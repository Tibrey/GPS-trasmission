from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import get_settings
from .database import engine, Base
from .api import auth, poles, materials, inventory, movement, verification, dashboard

settings = get_settings()
app = FastAPI(title="Electrical Line Inventory & GPS Tracking API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.CORS_ORIGINS.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(poles.router)
app.include_router(materials.router)
app.include_router(inventory.router)
app.include_router(movement.router)
app.include_router(verification.router)
app.include_router(dashboard.router)


@app.get("/health")
def health():
    return {"status": "ok"}
