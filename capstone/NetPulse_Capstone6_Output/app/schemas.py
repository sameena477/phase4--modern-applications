from pydantic import BaseModel, Field


class DeviceResponse(BaseModel):
    device_id: str
    name: str
    device_type: str
    ip_address: str
    status: str

    model_config = {"from_attributes": True}


class DeviceCreate(BaseModel):
    name: str = Field(min_length=1)
    device_type: str = Field(min_length=1)
    ip_address: str = Field(min_length=1)
    status: str = Field(default="offline", pattern="^(online|offline)$")
