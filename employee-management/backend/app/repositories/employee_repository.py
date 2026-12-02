


from sqlalchemy.orm import Session
from app.models.employee_model import Employee


def get_all_employees(db: Session):
    return db.query(Employee).all()


def get_employee_by_id(db: Session, employee_id: int):
    return db.query(Employee).filter(
        Employee.id == employee_id
    ).first()


# Add a new employee
def create_employee(db: Session, employee_data):
    new_employee = Employee(**employee_data)
    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    return new_employee


# Delete employee by ID
def delete_employee(db: Session, employee_id: int):
    employee = get_employee_by_id(db, employee_id)

    if employee:
        db.delete(employee)
        db.commit()

    return employee

