import React from 'react';
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import SellerDashboard from './SellerDashboard';
import SellerOrders from './SellerOrders';
import SellerProducts from './SellerProducts';
import SellerProfile from './SellerProfile';
import SellerSettings from './SellerSettings';
import './sellerstyle.css';

const SellerNavBar = ({ onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <div>
      <nav className="navbar">
        {/* Icon on the left */}
        <img
          src="/taru_foundation_icon.png"
          alt="Taru Foundation"
          className="navbar-icon"
        />

        {/* Menu on the right */}
        <ul className="navbar-menu">
          <li className="navbar-item">
            <NavLink
              to="/seller/dashboard"
              className={({ isActive }) =>
                isActive ? 'navbar-link active' : 'navbar-link'
              }
            >
              Dashboard
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink
              to="/seller/products"
              className={({ isActive }) =>
                isActive ? 'navbar-link active' : 'navbar-link'
              }
            >
              My Products
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink
              to="/seller/orders"
              className={({ isActive }) =>
                isActive ? 'navbar-link active' : 'navbar-link'
              }
            >
              Orders
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink
              to="/seller/profile"
              className={({ isActive }) =>
                isActive ? 'navbar-link active' : 'navbar-link'
              }
            >
              Profile
            </NavLink>
          </li>
          <li className="navbar-item">
            <NavLink
              to="/seller/settings"
              className={({ isActive }) =>
                isActive ? 'navbar-link active' : 'navbar-link'
              }
            >
              Settings
            </NavLink>
          </li>
          <li className="navbar-item">
            <button className="navbar-link" onClick={handleLogout}>
              Logout
            </button>
          </li>
        </ul>
      </nav>

      <Routes>
        <Route path="/seller/dashboard" element={<SellerDashboard />} />
        <Route path="/seller/products" element={<SellerProducts />} />
        <Route path="/seller/orders" element={<SellerOrders />} />
        <Route path="/seller/profile" element={<SellerProfile />} />
        <Route path="/seller/settings" element={<SellerSettings />} />
      </Routes>
    </div>
  );
};

export default SellerNavBar;
