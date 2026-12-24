"""One factory for the list/get/create/update/delete routes shared by all resume sections."""

from fastapi import APIRouter, Body, HTTPException, status
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel, ValidationError
from sqlalchemy import select

from app.database import Base, DbSession
from app.security import Admin


def get_or_404(db: DbSession, model: type[Base], item_id: int):
    item = db.get(model, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{model.__name__} not found")
    return item


def crud_router(
    *,
    prefix: str,
    tag: str,
    model: type[Base],
    schema_in: type[BaseModel],
    schema_out: type[BaseModel],
    order_by: tuple,
) -> APIRouter:
    router = APIRouter(prefix=prefix, tags=[tag])

    @router.get("", response_model=list[schema_out])
    def list_items(db: DbSession):
        return db.scalars(select(model).order_by(*order_by)).all()

    @router.get("/{item_id}", response_model=schema_out)
    def get_item(item_id: int, db: DbSession):
        return get_or_404(db, model, item_id)

    @router.post("", response_model=schema_out, status_code=201, dependencies=[Admin])
    def create_item(payload: schema_in, db: DbSession):
        item = model(**payload.model_dump())
        db.add(item)
        db.commit()
        return item

    @router.patch("/{item_id}", response_model=schema_out, dependencies=[Admin])
    def update_item(item_id: int, db: DbSession, changes: dict = Body()):
        item = get_or_404(db, model, item_id)
        # Validate the merged result so partial updates obey the same rules as creates.
        current = {name: getattr(item, name) for name in schema_in.model_fields}
        try:
            merged = schema_in.model_validate({**current, **changes})
        except ValidationError as exc:
            raise RequestValidationError(exc.errors(include_context=False)) from exc
        for name, value in merged.model_dump().items():
            setattr(item, name, value)
        db.commit()
        return item

    @router.delete("/{item_id}", status_code=204, dependencies=[Admin])
    def delete_item(item_id: int, db: DbSession):
        db.delete(get_or_404(db, model, item_id))
        db.commit()

    return router
