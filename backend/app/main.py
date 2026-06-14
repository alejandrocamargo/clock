from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.game import router as game_router
from app.core.config import CORS_ORIGINS

app = FastAPI(
    title="Read the Clock — Game API",
    version="1.0.0",
    description="Backend REST API for the 'Read the Clock' educational game. All state is ephemeral; no user data is persisted.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(game_router)


@app.get("/health")
async def health():
    return {"status": "ok"}
