

from sqlalchemy.orm import Session
from app.repositories import employee_repository


def get_all_employees(db: Session):
    return employee_repository.get_all_employees(db)


def get_employee_by_id(db: Session, employee_id: int):
    return employee_repository.get_employee_by_id(db, employee_id)


def create_employee(db: Session, employee_data):
    return employee_repository.create_employee(
        db, employee_data.model_dump()
    )


def delete_employee(db: Session, employee_id: int):
    return employee_repository.delete_employee(db, employee_id)
