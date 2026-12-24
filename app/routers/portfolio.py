from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from app import models, schemas
from app.database import DbSession
from app.routers.sections import SECTIONS
from app.security import Admin

router = APIRouter()


@router.get("/portfolio", response_model=schemas.PortfolioOut, tags=["portfolio"])
def get_portfolio(db: DbSession):
    """Everything the home page needs, in one request."""
    sections = {
        name: db.scalars(select(model).order_by(*order_by)).all()
        for name, (model, _, _, order_by) in SECTIONS.items()
    }
    return {"profile": db.get(models.Profile, 1), **sections}


@router.get("/profile", response_model=schemas.ProfileOut, tags=["profile"])
def get_profile(db: DbSession):
    profile = db.get(models.Profile, 1)
    if profile is None:
        raise HTTPException(404, "Profile not set up yet")
    return profile


@router.put("/profile", response_model=schemas.ProfileOut, tags=["profile"], dependencies=[Admin])
def save_profile(payload: schemas.ProfileIn, db: DbSession):
    profile = db.merge(models.Profile(id=1, **payload.model_dump()))
    db.commit()
    return profile
