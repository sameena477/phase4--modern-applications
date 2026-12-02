import logging
import uuid

from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import Device
from app.schemas import DeviceCreate, DeviceResponse

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("netpulse")

Base.metadata.create_all(bind=engine)

app = FastAPI(title="NetPulse API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEFAULT_PAGE_SIZE = 100


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled request error")
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "X-Request-ID": request_id},
        headers={"X-Request-ID": request_id},
    )


@app.get("/")
def root():
    return {"name": "NetPulse API", "status": "running"}


@app.get("/devices")
def list_devices(
    status: str | None = None,
    device_type: str | None = None,
    search: str | None = None,
    limit: int | None = Query(default=None, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Device)

    if status:
        query = query.filter(Device.status == status)
    if device_type:
        query = query.filter(Device.device_type == device_type)
    if search:
        pattern = f"%{search}%"
        query = query.filter(Device.name.ilike(pattern) | Device.ip_address.ilike(pattern))

    query = query.order_by(Device.device_id.asc())

    if limit is None:
        limit = DEFAULT_PAGE_SIZE if offset else None

    if offset:
        query = query.offset(offset)
    if limit is not None:
        query = query.limit(limit)

    devices = query.all()
    return [
        {
            "device_id": device.device_id,
            "name": device.name,
            "device_type": device.device_type,
            "ip_address": device.ip_address,
            "status": device.status,
        }
        for device in devices
    ]


@app.post("/devices", response_model=DeviceResponse, status_code=status.HTTP_201_CREATED)
def create_device(payload: DeviceCreate, db: Session = Depends(get_db)):
    if payload.device_type not in {"router", "switch", "server"}:
        raise HTTPException(status_code=422, detail="device_type must be router, switch, or server")

    duplicate = db.query(Device).filter(
        (Device.name == payload.name) | (Device.ip_address == payload.ip_address)
    ).first()
    if duplicate:
        raise HTTPException(status_code=409, detail="A device with this name or IP address already exists")

    device = Device(
        name=payload.name.strip(),
        device_type=payload.device_type,
        ip_address=payload.ip_address.strip(),
        status=payload.status,
    )
    db.add(device)
    db.commit()
    db.refresh(device)
    logger.info("Device registered", extra={"device_id": device.device_id})
    return device


@app.get("/devices/{device_id}")
def get_device(device_id: str, db: Session = Depends(get_db)):
    device = db.query(Device).filter(Device.device_id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    return {
        "device_id": device.device_id,
        "name": device.name,
        "device_type": device.device_type,
        "ip_address": device.ip_address,
        "status": device.status,
    }
