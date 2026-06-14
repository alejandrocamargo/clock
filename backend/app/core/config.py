import os

CORS_ORIGINS: list[str] = [
    "http://localhost:5173",
    "http://localhost:3000",
    os.getenv("FRONTEND_ORIGIN", ""),
]

CORS_ORIGINS = [o for o in CORS_ORIGINS if o]
