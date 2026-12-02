import EmployeeForm from "./EmployeeForm.jsx";

export default function AddEmployee({ onAdd, loading }) {
  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">EMPLOYEE RECORDS</p>
          <h2>Add an employee</h2>
          <p className="muted">Add a new team member to your organization.</p>
        </div>
      </div>
      <EmployeeForm
        submitLabel={loading ? "Saving…" : "Save employee"}
        onSubmit={onAdd}
      />
    </section>
  );
}
