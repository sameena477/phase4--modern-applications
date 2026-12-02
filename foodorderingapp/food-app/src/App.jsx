
import { useState } from 'react';

import Home from './components/Home';
import Food from './components/Food';
import Veg from './components/Veg';
import NonVeg from './components/NonVeg';
import Signup from './components/Signup';
import Login from './components/Login';

import './App.css';

function App() {
  const [page, setPage] = useState('home');

  return (
    <div>
      <nav>
        <button onClick={() => setPage('home')}>Home</button>
        <button onClick={() => setPage('food')}>Food</button>
        <button onClick={() => setPage('veg')}>Veg</button>
        <button onClick={() => setPage('nonveg')}>Non-Veg</button>
        <button onClick={() => setPage('signup')}>Signup</button>
        <button onClick={() => setPage('login')}>Login</button>
      </nav>

      <div className="content">
        {page === 'home' && <Home />}
        {page === 'food' && <Food />}
        {page === 'veg' && <Veg />}
        {page === 'nonveg' && <NonVeg />}
        {page === 'signup' && <Signup />}
        {page === 'login' && <Login />}
      </div>
    </div>
  );
}

export default App;  

      