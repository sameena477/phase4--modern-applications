from employee_api.repositories import employee_repository


class EmployeeAlreadyExistsError(Exception):
    pass


def list_employees():
    return employee_repository.list_all()


def create_employee(employee):
    if employee_repository.find_by_id(employee["id"]) is not None:
        raise EmployeeAlreadyExistsError(
            "An employee with this id already exists."
        )
    return employee_repository.add(employee)
