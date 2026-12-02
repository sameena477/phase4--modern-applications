import { useState } from "react";

const blankEmployee = { name: "", age: "", salary: "", designation: "" };

export default function EmployeeForm({
  initialValues = blankEmployee,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    name: initialValues.name ?? "",
    age: initialValues.age ?? "",
    salary: initialValues.salary ?? "",
    designation: initialValues.designation ?? "",
  });
  const [validationError, setValidationError] = useState("");

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submit(event) {
    event.preventDefault();
    const age = Number(values.age);
    const salary = Number(values.salary);

    if (!values.name.trim() || !values.designation.trim()) {
      setValidationError("Name and designation are required.");
      return;
    }
    if (!Number.isInteger(age) || age < 16 || age > 100) {
      setValidationError("Enter an age between 16 and 100.");
      return;
    }
    if (!Number.isFinite(salary) || salary < 0) {
      setValidationError("Enter a valid, non-negative salary.");
      return;
    }

    setValidationError("");
    onSubmit({
      name: values.name.trim(),
      age,
      salary,
      designation: values.designation.trim(),
    });
  }

  return (
    <form className="employee-form" onSubmit={submit} noValidate>
      {validationError && <p className="form-error" role="alert">{validationError}</p>}
      <label>
        Employee name
        <input name="name" value={values.name} onChange={updateField} autoComplete="name" required />
      </label>
      <div className="form-grid">
        <label>
          Age
          <input name="age" type="number" min="16" max="100" value={values.age} onChange={updateField} required />
        </label>
        <label>
          Salary
          <input name="salary" type="number" min="0" step="0.01" value={values.salary} onChange={updateField} required />
        </label>
      </div>
      <label>
        Designation
        <input name="designation" value={values.designation} onChange={updateField} required />
      </label>
      <div className="form-actions">
        {onCancel && <button className="button button-muted" type="button" onClick={onCancel}>Cancel</button>}
        <button className="button button-primary" type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}
