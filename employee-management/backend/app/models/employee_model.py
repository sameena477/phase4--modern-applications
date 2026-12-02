
from sqlalchemy import Column, Integer, String, DECIMAL
from app.database import Base


class Employee(Base):

    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    name = Column(String(100), nullable=False)

    email = Column(String(100), nullable=False)

    department = Column(String(100))

    salary = Column(DECIMAL(10, 2))
