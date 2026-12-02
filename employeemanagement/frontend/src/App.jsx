import { useCallback, useEffect, useState } from "react";
import { employeeApi, getErrorMessage, normalizeEmployee, normalizeEmployees } from "./api/employees.js";
import AddEmployee from "./components/AddEmployee.jsx";
import DeleteAllEmployees from "./components/DeleteAllEmployees.jsx";
import DeleteEmployeeById from "./components/DeleteEmployeeById.jsx";
import DisplayAllEmployees from "./components/DisplayAllEmployees.jsx";
import DisplayEmployeeById from "./components/DisplayEmployeeById.jsx";
import UpdateEmployee from "./components/UpdateEmployee.jsx";

const navigation = [
  { id: "home", label: "Home" },
  { id: "add", label: "Add Employee" },
  { id: "employees", label: "Display All Employees" },
];

export default function App() {
  const [page, setPage] = useState("home");
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editing, setEditing] = useState(null);
  const [lookup, setLookup] = useState(null);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await employeeApi.getAll();
      setEmployees(normalizeEmployees(data));
    } catch (requestError) {
      setError(requestError instanceof Error && !requestError.response
        ? requestError.message
        : getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadEmployees(); }, [loadEmployees]);

  function navigate(nextPage) {
    setPage(nextPage);
    setEditing(null);
    setLookup(null);
    setError("");
    setSuccess("");
  }

  async function addEmployee(employee) {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await employeeApi.create(employee);
      setSuccess("Employee added successfully.");
      setPage("employees");
      await loadEmployees();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  async function updateEmployee(id, employee) {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await employeeApi.update(id, employee);
      setSuccess("Employee updated successfully.");
      setEditing(null);
      setPage("employees");
      await loadEmployees();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  async function deleteEmployee(id) {
    if (id == null || id === "") {
      setError("This employee record does not include an ID and cannot be deleted.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await employeeApi.remove(id);
      setSuccess(`Employee ${id} deleted successfully.`);
      await loadEmployees();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  async function deleteAllEmployees() {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await employeeApi.removeAll();
      setSuccess("All employee records deleted successfully.");
      setLookup(null);
      await loadEmployees();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  async function searchEmployee(id) {
    if (!id) return;
    setLoading(true);
    setError("");
    setSuccess("");
    setLookup(null);
    try {
      const { data } = await employeeApi.getById(id);
      setLookup(normalizeEmployee(data));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  const pageTitle = page === "home" ? "Overview" : navigation.find((item) => item.id === page)?.label ?? page;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); navigate("home"); }}>
          <span className="brand-mark">P</span>
          <span>People<span className="brand-light">Desk</span></span>
        </a>
        <p className="sidebar-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => navigate(item.id)}>
              <span className="nav-indicator" />
              {item.label}
            </button>
          ))}
          <p className="sidebar-label tools-label">EMPLOYEE TOOLS</p>
          <button className={`nav-item ${page === "lookup" ? "active" : ""}`} onClick={() => navigate("lookup")}><span className="nav-indicator" />Find by ID</button>
          <button className={`nav-item ${page === "delete" ? "active" : ""}`} onClick={() => navigate("delete")}><span className="nav-indicator" />Delete by ID</button>
          <button className={`nav-item ${page === "deleteAll" ? "active" : ""}`} onClick={() => navigate("deleteAll")}><span className="nav-indicator" />Delete all</button>
        </nav>
        <div className="sidebar-footer"><span className="status-dot" />Connected to employee workspace</div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">Workspace <span>/</span> <strong>{editing ? "Edit employee" : pageTitle}</strong></div>
          <div className="profile"><span className="profile-avatar">HR</span><span>Administrator</span></div>
        </header>
        <div className="content">
          <div className="welcome-row">
            <div><p className="eyebrow">PEOPLE OPERATIONS</p><h1>{editing ? "Update employee" : page === "home" ? "Employee overview" : pageTitle}</h1></div>
            {page === "home" && <button className="button button-primary" onClick={() => navigate("add")}><span aria-hidden="true">＋</span> Add employee</button>}
          </div>

          {error && <div className="notice notice-error" role="alert"><span>!</span><p>{error}</p><button aria-label="Dismiss error" onClick={() => setError("")}>×</button></div>}
          {success && <div className="notice notice-success" role="status"><span>✓</span><p>{success}</p><button aria-label="Dismiss message" onClick={() => setSuccess("")}>×</button></div>}

          {editing ? (
            <UpdateEmployee
              employee={editing}
              loading={loading}
              onUpdate={updateEmployee}
              onCancel={() => setEditing(null)}
            />
          ) : (
            <>
              {page === "home" && (
                <>
                  <div className="summary-grid">
                    <article className="summary-card"><span className="summary-icon icon-blue">♙</span><div><span className="summary-label">Total employees</span><strong>{loading ? "…" : employees.length}</strong><small>Current records</small></div></article>
                    <article className="summary-card"><span className="summary-icon icon-purple">⌕</span><div><span className="summary-label">Quick lookup</span><strong className="summary-text">Find a person</strong><button className="inline-link" onClick={() => navigate("lookup")}>Search by ID →</button></div></article>
                    <article className="summary-card"><span className="summary-icon icon-green">＋</span><div><span className="summary-label">Team growth</span><strong className="summary-text">Add a teammate</strong><button className="inline-link" onClick={() => navigate("add")}>Create employee →</button></div></article>
                  </div>
                  <DisplayAllEmployees employees={employees} loading={loading} onRefresh={loadEmployees} onEdit={(employee) => setEditing(employee)} onDelete={deleteEmployee} />
                </>
              )}
              {page === "employees" && (
                <DisplayAllEmployees employees={employees} loading={loading} onRefresh={loadEmployees} onEdit={(employee) => setEditing(employee)} onDelete={deleteEmployee} />
              )}
              {page === "add" && <AddEmployee onAdd={addEmployee} loading={loading} />}
              {page === "lookup" && <DisplayEmployeeById onSearch={searchEmployee} loading={loading} employee={lookup} />}
              {page === "delete" && <DeleteEmployeeById onDelete={deleteEmployee} loading={loading} />}
              {page === "deleteAll" && <DeleteAllEmployees onDeleteAll={deleteAllEmployees} loading={loading} employeeCount={employees.length} />}
            </>
          )}
          <footer className="page-footer">PeopleDesk <span>·</span> Employee management</footer>
        </div>
      </main>
    </div>
  );
}
