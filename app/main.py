from fastapi import APIRouter, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError

from app.config import get_settings
from app.database import DbSession
from app.routers import contact, portfolio, sections

app = FastAPI(title="Portfolio API", version="0.1.0")


@app.get("/")
def root():
    return {
        "message": "API is running successfully",
        "docs": "/docs"
    }

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(IntegrityError)
def integrity_error(request: Request, exc: IntegrityError):
    return JSONResponse({"detail": "Conflicts with an existing record"}, status_code=409)


@app.get("/health", tags=["health"])
def health(db: DbSession) -> dict[str, str]:
    db.execute(text("SELECT 1"))
    return {"status": "ok"}


api = APIRouter(prefix="/api/v1")
api.include_router(portfolio.router)
api.include_router(contact.router)
for router in sections.routers:
    api.include_router(router)
app.include_router(api)
