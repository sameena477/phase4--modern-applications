class EmployeeRepository:
    def __init__(self):
        self._employees = []

    def list_all(self):
        return [employee.copy() for employee in self._employees]

    def find_by_id(self, employee_id):
        for employee in self._employees:
            if employee["id"] == employee_id:
                return employee.copy()
        return None

    def add(self, employee):
        stored_employee = employee.copy()
        self._employees.append(stored_employee)
        return stored_employee.copy()

    def clear(self):
        self._employees.clear()


employee_repository = EmployeeRepository()
