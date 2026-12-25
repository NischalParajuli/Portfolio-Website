from datetime import timedelta

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import func, select

from app import models, schemas
from app.database import DbSession
from app.routers.crud import get_or_404
from app.security import Admin

router = APIRouter(prefix="/contact", tags=["contact"])

# Counted in the database, because serverless instances share no memory.
HOURLY_LIMIT_PER_EMAIL = 3
HOURLY_LIMIT_TOTAL = 20


def check_rate_limit(db: DbSession, email: str) -> None:
    total, from_email = db.execute(
        select(
            func.count(),
            func.count().filter(func.lower(models.ContactMessage.email) == email.lower()),
        ).where(models.ContactMessage.created_at > func.now() - timedelta(hours=1))
    ).one()
    if from_email >= HOURLY_LIMIT_PER_EMAIL or total >= HOURLY_LIMIT_TOTAL:
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS, "Too many messages, try again later"
        )


@router.post("", status_code=201)
def send_message(payload: schemas.ContactSubmit, db: DbSession) -> dict[str, str]:
    # Bots get the normal reply, so they have no reason to adapt.
    if not payload.website:
        check_rate_limit(db, payload.email)
        db.add(models.ContactMessage(**payload.model_dump(exclude={"website"})))
        db.commit()
    return {"detail": "Message received"}


@router.get("", response_model=list[schemas.ContactOut], dependencies=[Admin])
def list_messages(db: DbSession, limit: int = 50, offset: int = 0):
    query = select(models.ContactMessage).order_by(models.ContactMessage.id.desc())
    return db.scalars(query.limit(max(1, min(limit, 100))).offset(max(0, offset))).all()


@router.patch("/{message_id}/read", response_model=schemas.ContactOut, dependencies=[Admin])
def mark_read(message_id: int, db: DbSession):
    message = get_or_404(db, models.ContactMessage, message_id)
    message.is_read = True
    db.commit()
    return message


@router.delete("/{message_id}", status_code=204, dependencies=[Admin])
def delete_message(message_id: int, db: DbSession):
    db.delete(get_or_404(db, models.ContactMessage, message_id))
    db.commit()
