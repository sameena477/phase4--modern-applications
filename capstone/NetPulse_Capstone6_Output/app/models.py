import uuid

from sqlalchemy import Column, String

from app.database import Base


class Device(Base):
    __tablename__ = "devices"

    device_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    device_type = Column(String, nullable=False)
    ip_address = Column(String, nullable=False, unique=True)
    status = Column(String, nullable=False, default="offline")
