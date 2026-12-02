import EmployeeForm from "./EmployeeForm.jsx";

export default function UpdateEmployee({ employee, onUpdate, onCancel, loading }) {
  const id = employee.id ?? employee.employee_id ?? employee.employeeId;

  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">EMPLOYEE RECORDS · ID {id}</p>
          <h2>Update employee</h2>
          <p className="muted">Edit the employee details below.</p>
        </div>
      </div>
      <EmployeeForm
        initialValues={employee}
        submitLabel={loading ? "Saving…" : "Save changes"}
        onSubmit={(values) => onUpdate(id, values)}
        onCancel={onCancel}
      />
    </section>
  );
}
