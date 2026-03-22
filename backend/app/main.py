from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import check_database_connection
from app.routers import auth, users, assets, audit

app = FastAPI(
    title="AssetManagement API",
    description="Role-Based Asset and Document Management Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(assets.router)
app.include_router(audit.router)


@app.on_event("startup")
async def startup() -> None:
    await check_database_connection()


@app.get("/health")
async def health():
    return {"status": "ok"}
