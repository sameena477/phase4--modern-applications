


import { useState } from 'react';

import Home from './components/Home';
import Login from './components/Login';
import Signup from './components/Signup';
import Contacts from './components/Contacts';

import './App.css';

function App() {
  const [page, setPage] = useState('home');

  return (
    <div>
      <nav>
        <button onClick={() => setPage('home')}>Home</button>
        <button onClick={() => setPage('login')}>Login</button>
        <button onClick={() => setPage('signup')}>Signup</button>
        <button onClick={() => setPage('contacts')}>Contacts</button>
      </nav>

      <div className="content">
        {page === 'home' && <Home />}
        {page === 'login' && <Login />}
        {page === 'signup' && <Signup />}
        {page === 'contacts' && <Contacts />}
      </div>
    </div>
  );
}

export default App;
