from fastapi import APIRouter
from sqlalchemy import select

from app import models, schemas
from app.database import DbSession
from app.routers.crud import get_or_404
from app.security import Admin

router = APIRouter(prefix="/contact", tags=["contact"])


@router.post("", status_code=201)
def send_message(payload: schemas.ContactIn, db: DbSession) -> dict[str, str]:
    db.add(models.ContactMessage(**payload.model_dump()))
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
