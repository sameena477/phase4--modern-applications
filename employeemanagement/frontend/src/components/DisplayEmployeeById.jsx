import { useState } from "react";

export default function DisplayEmployeeById({ onSearch, loading, employee }) {
  const [id, setId] = useState("");
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">DIRECTORY LOOKUP</p>
          <h2>Find an employee</h2>
          <p className="muted">Search using an employee ID.</p>
        </div>
      </div>
      <form className="search-form" onSubmit={(event) => { event.preventDefault(); onSearch(id.trim()); }}>
        <label className="sr-only" htmlFor="employee-id">Employee ID</label>
        <input id="employee-id" value={id} onChange={(event) => setId(event.target.value)} placeholder="Enter employee ID" required />
        <button className="button button-primary" disabled={loading || !id.trim()}>{loading ? "Searching…" : "Search"}</button>
      </form>
      {employee && (
        <article className="employee-result">
          <div className="avatar">{(employee.name || "E").slice(0, 1).toUpperCase()}</div>
          <div className="result-details">
            <h3>{employee.name ?? "Employee"}</h3>
            <p>{employee.designation ?? "—"} <span>·</span> ID {employee.id ?? employee.employee_id ?? employee.employeeId ?? id}</p>
          </div>
          <div className="result-metrics"><span>Age</span><strong>{employee.age ?? "—"}</strong></div>
          <div className="result-metrics"><span>Salary</span><strong>{employee.salary == null ? "—" : Number(employee.salary).toLocaleString()}</strong></div>
        </article>
      )}
    </section>
  );
}
