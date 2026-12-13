from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routes.health import router as health_router
from app.routes.execution import router as execution_router

app = FastAPI(title="CodeVision API", version="0.1.0", description="Foundation API for CodeVision.")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type", "Authorization"])
app.include_router(health_router, prefix="/api")
app.include_router(execution_router, prefix="/api")

@app.get("/", tags=["meta"])
async def root() -> dict[str, str]:
    return {"name": "CodeVision API", "version": "0.1.0", "status": "foundation"}
