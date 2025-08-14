import React from 'react';
import { Link, useLocation, useNavigate, Routes, Route } from 'react-router-dom';
import './adminstyle.css';

// Import all admin-related components
import AdminDashboard from './adminDashboard';
import ViewSellers from './viewSellers';
import ViewBuyers from './viewBuyers';
import AdminSettings from './adminSettings';
import OrderStatus from './orderStatus';

const AdminNavBar = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <>
      <nav className="admin-navbar">
        <img
          src="/taru_foundation_icon.png"
          alt="Taru Foundation"
          className="navbar-icon"
        />
        <ul className="admin-navbar-menu">
          <li>
            <Link
              to="/admin/dashboard"
              className={location.pathname === '/admin/dashboard' ? 'active' : ''}
            >
              Dashboard
            </Link>
          </li>
          <li>
            <Link
              to="/admin/sellers"
              className={location.pathname === '/admin/sellers' ? 'active' : ''}
            >
              Sellers
            </Link>
          </li>
          <li>
            <Link
              to="/admin/users"
              className={location.pathname === '/admin/users' ? 'active' : ''}
            >
              Users
            </Link>
          </li>
          <li>
            <Link
              to="/admin/settings"
              className={location.pathname === '/admin/settings' ? 'active' : ''}
            >
              Settings
            </Link>
          </li>
          <li>
            <Link
              to="/admin/orderStatus"
              className={location.pathname === '/admin/orderStatus' ? 'active' : ''}
            >
              Orders
            </Link>
          </li>
          <li>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </li>
        </ul>
      </nav>

      {/* Admin Routes */}
      <Routes>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/sellers" element={<ViewSellers />} />
        <Route path="/admin/users" element={<ViewBuyers />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="/admin/orderStatus" element={<OrderStatus />} />
      </Routes>
    </>
  );
};

export default AdminNavBar;
