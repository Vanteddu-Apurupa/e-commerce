import React, { useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Home from "./Home";
import Shop from "./Shop";
import OurStories from "./OurStories";
import AboutUs from "./AboutUs";
import Contact from "./Contact";
import Login from "./Login";
import SignUp from "./SignUp";

import './style.css';

const MainNavBar = ({ onLogin }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const handleSuccessfulLogin = (role) => {
    onLogin(role);
    navigate(`/${role}/dashboard`);
  };

  return (
    <>
      <nav className="navbar">
        <img src="/taru_foundation_icon.png" alt="Taru Foundation" className="navbar-icon" />
        <div className="spacer"></div>
        <button className="navbar-toggle" onClick={toggleMenu}>
          ☰
        </button>
        <ul className={`navbar-menu ${menuOpen ? 'active' : ''}`}>
          <li className="navbar-item">
            <Link to="/" className={`navbar-link ${location.pathname === "/" ? "active" : ""}`}>Home</Link>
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
            <Link to="/login" className={`navbar-link ${location.pathname === "/login" ? "active" : ""}`}>Login</Link>
          </li>
          <li className="navbar-item">
            <Link to="/signup" className={`navbar-link ${location.pathname === "/signup" ? "active" : ""}`}>Sign Up</Link>
          </li>
        
        </ul>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/our-stories" element={<OurStories />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login onLogin={handleSuccessfulLogin} />} />
        <Route path="/signup" element={<SignUp />} />
      
      </Routes>
    </>
  );
};

export default MainNavBar;