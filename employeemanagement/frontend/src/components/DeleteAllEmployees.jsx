export default function DeleteAllEmployees({ onDeleteAll, loading, employeeCount }) {
  function confirmDelete() {
    const confirmed = window.confirm(
      `Delete all ${employeeCount} employee record${employeeCount === 1 ? "" : "s"}? This action cannot be undone.`,
    );
    if (confirmed) onDeleteAll();
  }

  return (
    <section className="panel danger-panel">
      <p className="eyebrow">DANGER ZONE</p>
      <h2>Delete all employees</h2>
      <p className="muted">
        Permanently remove every employee record from the database. This cannot be undone.
      </p>
      <div className="danger-callout">
        <div><strong>{employeeCount} records</strong><span>will be permanently deleted</span></div>
        <button className="button button-danger" onClick={confirmDelete} disabled={loading || employeeCount === 0}>
          {loading ? "Deleting…" : "Delete all employees"}
        </button>
      </div>
    </section>
  );
}
