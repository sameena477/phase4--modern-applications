
import React, { useEffect, useState } from 'react';
import axios from 'axios';

function DisplayEmployees() {

  const [employees, setEmployees] = useState([]);

  useEffect(() => {

    axios.get('http://127.0.0.1:8000/employees/')
      .then((response) => {
        setEmployees(response.data);
      })
      .catch((error) => {
        console.log('Error fetching employees:', error);
      });

  }, []);

  return (
    <div className="employee-container">

      <h1>Employee Details</h1>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Salary</th>
          </tr>
        </thead>

        <tbody>
          {employees.map((employee) => (

            <tr key={employee.id}>
              <td>{employee.id}</td>
              <td>{employee.name}</td>
              <td>{employee.email}</td>
              <td>{employee.department}</td>
              <td>{employee.salary}</td>
            </tr>

          ))}
        </tbody>
      </table>

    </div>
  );
}

export default DisplayEmployees;
