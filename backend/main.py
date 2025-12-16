from typing import Optional

from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Reservation System API", version="0.1.0")


@app.get("/health")
async def health_check() -> dict:
    """Liveness probe endpoint."""
    return {"status": "ok"}

class ReservationRequest(BaseModel):
    passenger: str
    seat_id: str
    source: Optional[str] = None


class PrintRequest(BaseModel):
    passenger: str
    seat_id: Optional[str] = None


@app.post("/reservations")
async def create_reservation(payload: ReservationRequest) -> dict:
    """Mock reservation endpoint"""
    return {
        "status": "MOCK RESPONSE",
        "seat": payload.seat_id,
        "passenger": payload.passenger,
        "source": payload.source or "manual",
    }


@app.post("/reservations/auto")
async def auto_reservation(payload: ReservationRequest) -> dict:
    """Mock auto assign endpoint"""
    return {
        "status": "MOCK RESPONSE",
        "seat": payload.seat_id,
        "passenger": payload.passenger,
        "source": payload.source or "auto",
    }


@app.post("/print")
async def print_boarding_pass(payload: PrintRequest) -> dict:
    """Print endpoint allows the frontend to call before printing."""
    return {"status": "MOCK RESPONSE", "seat": payload.seat_id, "passenger": payload.passenger}


@app.get("/")
async def root() -> dict:
    """Default route with brief instructions."""
    return {
        "message": "Reservation System API",
        "endpoints": ["/health", "/placeholders", "/reservations", "/reservations/auto", "/print"],
    }
