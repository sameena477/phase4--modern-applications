


import React, { useState } from 'react';

import Home from './components/Home';
import DisplayEmployees from './components/DisplayEmployees';
import AddEmployee from './components/AddEmployee';

import './App.css';

function App() {
  const [page, setPage] = useState('home');

  return (
    <div>
      {page === 'home' && (
        <Home
          onDisplay={() => setPage('display')}
          onAdd={() => setPage('add')}
        />
      )}

      {page === 'display' && (
        <DisplayEmployees />
      )}

      {page === 'add' && (
        <AddEmployee />
      )}
    </div>
  );
}

export default App;
