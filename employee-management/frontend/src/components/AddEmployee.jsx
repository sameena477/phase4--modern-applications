
import React, { useState } from 'react';
import axios from 'axios';

function AddEmployee() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    salary: ''
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

    setErrors({
      ...errors,
      [name]: ''
    });
  }

  function validateForm() {
    let newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Name must have at least 3 characters';
    } else if (!/^[A-Za-z ]+$/.test(formData.name.trim())) {
      newErrors.name = 'Only letters and spaces are allowed';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    } else if (formData.department.trim().length < 2) {
      newErrors.department = 'Department must have at least 2 characters';
    }

    if (formData.salary === '') {
      newErrors.salary = 'Salary is required';
    } else if (!Number.isFinite(Number(formData.salary)) ||
               Number(formData.salary) <= 0) {
      newErrors.salary = 'Salary must be greater than 0';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');

    if (!validateForm()) {
      return;
    }

    try {
      const response = await axios.post(
        'http://127.0.0.1:8000/employees/',
        {
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim(),
          department: formData.department.trim(),
          salary: Number(formData.salary)
        }
      );

      setMessage('Employee added successfully! ID: ' + response.data.id);

      setFormData({
        name: '',
        email: '',
        department: '',
        salary: ''
      });

      setErrors({});
    } catch (error) {
      if (error.response?.status === 422) {
        setMessage('Backend validation failed. Please check your details.');
      } else {
        setMessage('Unable to add employee. Please try again.');
      }
    }
  }

  return (
    <div className="form-container">
      <h2>Add Employee</h2>

      <form onSubmit={handleSubmit} noValidate>
        <label>Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter employee name"
        />
        {errors.name && <p className="error">{errors.name}</p>}

        <label>Email</label>
        <input
          type="text"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email"
        />
        {errors.email && <p className="error">{errors.email}</p>}

        <label>Department</label>
        <input
          type="text"
          name="department"
          value={formData.department}
          onChange={handleChange}
          placeholder="Enter department"
        />
        {errors.department && <p className="error">{errors.department}</p>}

        <label>Salary</label>
        <input
          type="number"
          name="salary"
          value={formData.salary}
          onChange={handleChange}
          placeholder="Enter salary"
        />
        {errors.salary && <p className="error">{errors.salary}</p>}

        <button type="submit">Add Employee</button>

        {message && <p>{message}</p>}
      </form>
    </div>
  );
}

export default AddEmployee;
