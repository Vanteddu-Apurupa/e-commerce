import { useEffect, useState } from "react";
import { Link, Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";

import BuyerOrders from "./BuyerOrders";
import BuyerProfile from "./BuyerProfile";
import Shop from "../mainFolder/Shop";
import Home from "../mainFolder/Home";
import OurStories from "../mainFolder/OurStories";
import AboutUs from "../mainFolder/AboutUs";
import Contact from "../mainFolder/Contact";
import Cart from "../mainFolder/Cart";

import './buyerstyle.css';

const BuyerNavBar = ({ onLogout }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('uname');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('user');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
    if (onLogout) {
      onLogout();
    }
    navigate('/login');
  };

  return (
    <>
      <nav className="navbar">
        <img src="/taru_foundation_icon.png" alt="Taru Foundation" className="navbar-icon" />
        <div className="spacer"></div>
        <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle navigation menu">☰</button>
        <ul className={`navbar-menu ${menuOpen ? 'active' : ''}`}>
          <li className="navbar-item">
            <Link to="/buyer/dashboard" className={`navbar-link ${location.pathname === "/buyer/dashboard" ? "active" : ""}`}>Home</Link>
          </li>
          <li className="navbar-item">
            <Link to="/shop" className={`navbar-link ${location.pathname === "/shop" ? "active" : ""}`}>Shop</Link>
          </li>
          <li className="navbar-item">
            <Link to="/our-stories" className={`navbar-link ${location.pathname === "/our-stories" ? "active" : ""}`}>Our Stories</Link>
          </li>
          <li className="navbar-item">
            <Link to="/about-us" className={`navbar-link ${location.pathname === "/about-us" ? "active" : ""}`}>About Us</Link>
          </li>
          <li className="navbar-item">
            <Link to="/contact" className={`navbar-link ${location.pathname === "/contact" ? "active" : ""}`}>Contact</Link>
          </li>
          <li className="navbar-item">
            <Link to="/cart" className={`navbar-link ${location.pathname === "/cart" ? "active" : ""}`}>Cart</Link>
          </li>
          <li className="navbar-item">
            <Link to="/buyer/orders" className={`navbar-link ${location.pathname === "/buyer/orders" ? "active" : ""}`}>Orders</Link>
          </li>
          <li className="navbar-item">
            <Link to="/buyer/profile" className={`navbar-link ${location.pathname === "/buyer/profile" ? "active" : ""}`}>Profile</Link>
          </li>
          <li className="navbar-item">
            <button className="navbar-link" onClick={handleLogout}>Logout</button>
          </li>
        </ul>
      </nav>

      <Routes>
        <Route path="/buyer" element={<Navigate to="/buyer/dashboard" />} />
        <Route path="/buyer/dashboard" element={<HomeWithWelcome />} />
        <Route path="/buyer/orders" element={<BuyerOrders />} />
        <Route path="/buyer/profile" element={<BuyerProfile />} />
        <Route path="/" element={<HomeWithWelcome />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/our-stories" element={<OurStories />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>
    </>
  );
};

const HomeWithWelcome = () => {
  const [buyerData, setBuyerData] = useState({});

  useEffect(() => {
    const storedData = localStorage.getItem('uname');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        setBuyerData(parsed);
      } catch (e) {
        console.error("Error parsing buyer data:", e);
        setBuyerData({ fullname: storedData });
      }
    }
  }, []);

  return (
    <>
      {buyerData?.fullname && (
        <div className="welcome-message">
          <h4>Welcome {buyerData.fullname}</h4>
        </div>
      )}
      <Home />
    </>
  );
};

export default BuyerNavBar;