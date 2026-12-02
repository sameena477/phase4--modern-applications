

from pydantic import BaseModel, ConfigDict


class EmployeeCreate(BaseModel):
    name: str
    email: str
    department: str | None = None
    salary: float | None = None


class EmployeeResponse(BaseModel):
    id: int
    name: str
    email: str
    department: str | None = None
    salary: float | None = None

    model_config = ConfigDict(from_attributes=True)
