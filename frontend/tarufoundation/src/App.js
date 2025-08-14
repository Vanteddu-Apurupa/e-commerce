import './mainFolder/style.css';

import MainNavBar from './mainFolder/MainNavBar';
import AdminNavBar from './admin/adminNavBar';
import SellerNavBar from './seller/sellerNavBar';
import BuyerNavBar from './buyer/BuyerNavBar';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';  // Removed useLocation
import { useEffect, useState } from 'react';
import { ToastContainer } from 'react-toastify';

function App() {
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    setUserRole(role);
  }, []);

  const handleLogin = (role) => {
    localStorage.setItem('userRole', role);
    setUserRole(role);
  };

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    setUserRole(null);
  };

  return (
    <div className="App">
      <Router>
        {userRole === 'admin' && <AdminNavBar onLogout={handleLogout} />}
        {userRole === 'seller' && <SellerNavBar onLogout={handleLogout} />}
        {userRole === 'buyer' && <BuyerNavBar onLogout={handleLogout} />}
        {!userRole && <MainNavBar onLogin={handleLogin} />}

        <Routes>
          {userRole === 'admin' && (
            <Route path="/" element={<Navigate to="/admin/dashboard" />} />
          )}
          {userRole === 'seller' && (
            <Route path="/" element={<Navigate to="/seller/dashboard" />} />
          )}
          {userRole === 'buyer' && (
            <Route path="/" element={<Navigate to="/buyer/dashboard" />} />
          )}
        </Routes>

        <ToastContainer />
      </Router>
   


  <header>
    {/* … your logo, links, etc. … */}
    <div id="google_translate_element" style={{ display: 'inline‑block', marginLeft: '1rem' }}></div>
  </header>
   </div>
  );
}
export default App;
