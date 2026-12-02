import { useState } from "react";

export default function DeleteEmployeeById({ onDelete, loading }) {
  const [id, setId] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!id.trim()) return;
    if (window.confirm(`Delete employee ${id.trim()}? This action cannot be undone.`)) {
      onDelete(id.trim());
      setId("");
    }
  }

  return (
    <section className="panel danger-panel">
      <p className="eyebrow">REMOVE A RECORD</p>
      <h2>Delete employee by ID</h2>
      <p className="muted">Enter the ID of the employee record you want to permanently remove.</p>
      <form className="search-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="delete-employee-id">Employee ID</label>
        <input id="delete-employee-id" value={id} onChange={(event) => setId(event.target.value)} placeholder="Enter employee ID" required />
        <button className="button button-danger" disabled={loading || !id.trim()}>{loading ? "Deleting…" : "Delete employee"}</button>
      </form>
    </section>
  );
}
