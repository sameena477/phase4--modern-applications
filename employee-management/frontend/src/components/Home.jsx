

import React from 'react';

function Home({ onDisplay, onAdd }) {
  return (
    <div className="home-container">
      <h1>Employee Management System</h1>

      <p>Welcome to Employee Management System</p>

      <button onClick={onDisplay}>
        Display Employees
      </button>

      <button
        onClick={onAdd}
        style={{ marginLeft: '15px' }}
      >
        Add Employee
      </button>
    </div>
  );
}

export default Home;
