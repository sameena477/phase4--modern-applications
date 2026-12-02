import { employeeId } from "../api/employees.js";

export default function DisplayAllEmployees({
  employees,
  loading,
  onEdit,
  onDelete,
  onRefresh,
}) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">DIRECTORY</p>
          <h2>All employees <span className="count-badge">{employees.length}</span></h2>
          <p className="muted">View and manage your employee records.</p>
        </div>
        <button className="button button-muted" onClick={onRefresh} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Employee</th><th>ID</th><th>Age</th><th>Salary</th><th>Designation</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {employees.map((employee, index) => {
              const id = employeeId(employee);
              return (
                <tr key={id ?? `${employee.name}-${index}`}>
                  <td className="employee-name">{employee.name ?? "—"}</td>
                  <td>{id ?? "—"}</td>
                  <td>{employee.age ?? "—"}</td>
                  <td>{employee.salary == null ? "—" : Number(employee.salary).toLocaleString()}</td>
                  <td><span className="role-pill">{employee.designation ?? "—"}</span></td>
                  <td>
                    <div className="row-actions">
                      <button className="text-button" onClick={() => onEdit(employee)} disabled={id == null}>Edit</button>
                      <button className="text-button text-danger" onClick={() => onDelete(id)} disabled={id == null}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!loading && employees.length === 0 && (
              <tr><td className="empty-state" colSpan="6">No employees found. Add an employee to get started.</td></tr>
            )}
            {loading && employees.length === 0 && (
              <tr><td className="empty-state" colSpan="6">Loading employee records…</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
