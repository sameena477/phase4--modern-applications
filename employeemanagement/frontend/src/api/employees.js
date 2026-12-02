import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

const employeePath = "/employees";

export const employeeApi = {
  getAll: () => api.get(employeePath),
  getById: (id) => api.get(`${employeePath}/${encodeURIComponent(id)}`),
  create: (employee) => api.post(employeePath, employee),
  update: (id, employee) =>
    api.put(`${employeePath}/${encodeURIComponent(id)}`, employee),
  remove: (id) => api.delete(`${employeePath}/${encodeURIComponent(id)}`),
  removeAll: () => api.delete(employeePath),
};

export function getErrorMessage(error) {
  const detail = error.response?.data?.detail ?? error.response?.data?.message;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || String(item)).join(" ");
  }
  if (typeof detail === "string") return detail;
  if (error.code === "ECONNABORTED") {
    return "The server took too long to respond. Please try again.";
  }
  if (!error.response) {
    return "Could not reach the API. Check the backend URL and that the server is running.";
  }
  return `Request failed (${error.response.status}). Please try again.`;
}

export function normalizeEmployees(payload) {
  const rows = Array.isArray(payload)
    ? payload
    : payload?.employees ?? payload?.data;

  if (!Array.isArray(rows)) {
    throw new Error("The API returned an unexpected employee list format.");
  }
  return rows;
}

export function normalizeEmployee(payload) {
  const employee = payload?.employee ?? payload?.data ?? payload;
  if (!employee || typeof employee !== "object" || Array.isArray(employee)) {
    throw new Error("The API returned an unexpected employee format.");
  }
  return employee;
}

export function employeeId(employee) {
  return employee.id ?? employee.employee_id ?? employee.employeeId;
}
