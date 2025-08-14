import React, { useState, Component } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

// Error Boundary to catch Google Sign-In errors
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <p style={{
          color: '#ef4444',
          fontSize: '14px',
          textAlign: 'center',
          fontFamily: "'Poppins', 'Arial', sans-serif"
        }}>
          Something went wrong with Google Sign-In. Please try again or use manual sign-up.
        </p>
      );
    }
    return this.props.children;
  }
}

function SignUp({ onLogin }) {
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: ''
    },
    role: 'buyer'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({
    fullname: '',
    email: '',
    password: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: ''
    }
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('address.')) {
      const addressField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
      setErrors(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: ''
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      fullname: '',
      email: '',
      password: '',
      phone: '',
      address: {
        street: '',
        city: '',
        state: '',
        postalCode: ''
      }
    };
    let isValid = true;

    if (!formData.fullname) {
      newErrors.fullname = 'Full name is required';
      isValid = false;
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
      isValid = false;
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(formData.password)) {
      newErrors.password = 'Password must be at least 8 characters and include one uppercase letter, one lowercase letter, one number, and one special character';
      isValid = false;
    }
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
      isValid = false;
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
      isValid = false;
    }
    if (!formData.address.street) {
      newErrors.address.street = 'Street is required';
      isValid = false;
    }
    if (!formData.address.city) {
      newErrors.address.city = 'City is required';
      isValid = false;
    }
    if (!formData.address.state) {
      newErrors.address.state = 'State is required';
      isValid = false;
    }
    if (!formData.address.postalCode) {
      newErrors.address.postalCode = 'Postal code is required';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      await axios.post('http://localhost:2014/users/insertuser', formData);
      toast.success('User created successfully! Please log in.');
      navigate('/login');
    } catch (error) {
      console.error('Manual signup error:', error);
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const responseGoogle = async (credentialResponse) => {
    try {
      setIsLoading(true);
      console.log('Google Credential:', credentialResponse); // Debug credential
      const res = await axios.post(
        'http://localhost:2014/users/auth/google',
        { credential: credentialResponse.credential },
        { withCredentials: true }
      );
      const user = res.data.user;
      const userRole = user.role;
      localStorage.setItem('role', userRole);
      localStorage.setItem('userId', user._id);
      localStorage.setItem('email', user.email);
      localStorage.setItem('uname', user.fullname);
      localStorage.setItem('user', JSON.stringify(user));
      if (onLogin) onLogin(userRole);
      toast.success('Google Sign-In successful!');
      navigate(`/${userRole}/`);
    } catch (error) {
      console.error('Google signup error:', error, error.stack);
      toast.error('Google signup failed. Try disabling browser extensions or using manual sign-up.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <GoogleOAuthProvider clientId="88424138298-ugvsn5606jt8phnk9321tc5i09ae63jl.apps.googleusercontent.com">
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(145deg, #4b0082, #00b7eb)',
          padding: '20px',
        }}
      >
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            padding: '40px',
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            width: '100%',
            maxWidth: '420px',
            position: 'relative',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.2)';
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '6px',
              background: 'linear-gradient(to right, #ff6b6b, #4ecdc4)',
              borderRadius: '20px 20px 0 0',
            }}
          />
          <h2
            style={{
              fontSize: '30px',
              fontWeight: '800',
              textAlign: 'center',
              color: '#ffffff',
              marginBottom: '12px',
              fontFamily: "'Poppins', 'Arial', sans-serif",
              letterSpacing: '0.5px',
            }}
          >
            Sign Up
          </h2>
          <p
            style={{
              textAlign: 'center',
              color: '#e5e7eb',
              marginBottom: '30px',
              fontSize: '16px',
              fontFamily: "'Poppins', 'Arial', sans-serif",
            }}
          >
            Create your Taru Foundation account
          </p>

          <ErrorBoundary>
            <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin
                onSuccess={responseGoogle}
                onError={() => {
                  console.error('Google signup failed');
                  toast.error('Google signup failed. Please try again.');
                }}
                text="Sign up with Google"
                shape="rectangular"
                theme="filled_black"
                width="300px"
              />
            </div>
          </ErrorBoundary>

          <p style={{ textAlign: 'center', color: '#e5e7eb', margin: '20px 0', fontSize: '14px' }}>
            ──── OR ────
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label
                htmlFor="fullname"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                Full Name
              </label>
              <input
                type="text"
                name="fullname"
                id="fullname"
                placeholder="Enter your full name"
                value={formData.fullname}
                onChange={handleChange}
                required
                aria-describedby="fullname-error"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: errors.fullname ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.fullname ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {errors.fullname && (
                <p
                  id="fullname-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.fullname}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="email"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                id="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                aria-describedby="email-error"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: errors.email ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.email ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {errors.email && (
                <p
                  id="email-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.email}
                </p>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <label
                htmlFor="password"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                id="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                aria-describedby="password-error"
                style={{
                  width: '100%',
                  padding: '12px 40px 12px 16px',
                  fontSize: '16px',
                  border: errors.password ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.password ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#e5e7eb',
                  cursor: 'pointer',
                  fontSize: '16px',
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
              {errors.password && (
                <p
                  id="password-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.password}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="phone"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                id="phone"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                required
                aria-describedby="phone-error"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: errors.phone ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.phone ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {errors.phone && (
                <p
                  id="phone-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.phone}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="street"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                Street
              </label>
              <input
                type="text"
                name="address.street"
                id="street"
                placeholder="Enter your street address"
                value={formData.address.street}
                onChange={handleChange}
                required
                aria-describedby="street-error"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: errors.address.street ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.address.street ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {errors.address.street && (
                <p
                  id="street-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.address.street}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="city"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                City
              </label>
              <input
                type="text"
                name="address.city"
                id="city"
                placeholder="Enter your city"
                value={formData.address.city}
                onChange={handleChange}
                required
                aria-describedby="city-error"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: errors.address.city ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.address.city ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {errors.address.city && (
                <p
                  id="city-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.address.city}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="state"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                State
              </label>
              <input
                type="text"
                name="address.state"
                id="state"
                placeholder="Enter your state"
                value={formData.address.state}
                onChange={handleChange}
                required
                aria-describedby="state-error"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: errors.address.state ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serifKids",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.address.state ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {errors.address.state && (
                <p
                  id="state-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.address.state}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="postalCode"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                Postal Code
              </label>
              <input
                type="text"
                name="address.postalCode"
                id="postalCode"
                placeholder="Enter your postal code"
                value={formData.address.postalCode}
                onChange={handleChange}
                required
                aria-describedby="postalCode-error"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: errors.address.postalCode ? '1px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = errors.address.postalCode ? '#ef4444' : 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {errors.address.postalCode && (
                <p
                  id="postalCode-error"
                  style={{
                    color: '#ef4444',
                    fontSize: '12px',
                    marginTop: '4px',
                    fontFamily: "'Poppins', 'Arial', sans-serif",
                  }}
                >
                  {errors.address.postalCode}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="role"
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e5e7eb',
                  marginBottom: '8px',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
              >
                Role
              </label>
              <select
                name="role"
                id="role"
                value={formData.role}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                  appearance: 'none',
                  cursor: 'pointer',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4ecdc4';
                  e.target.style.boxShadow = '0 0 0 3px rgba(78, 205, 196, 0.2)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '14px',
                background: isLoading
                  ? '#6b7280'
                  : 'linear-gradient(to right, #ff6b6b, #4ecdc4)',
                color: '#ffffff',
                fontSize: '16px',
                fontWeight: '600',
                border: 'none',
                borderRadius: '10px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'background 0.3s ease, transform 0.2s ease',
                fontFamily: "'Poppins', 'Arial', sans-serif",
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.target.style.transform = 'scale(1.03)';
                  e.target.style.background = 'linear-gradient(to right, #e65c5c, #45b7aa)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.target.style.transform = 'scale(1)';
                  e.target.style.background = 'linear-gradient(to right, #ff6b6b, #4ecdc4)';
                }
              }}
            >
              {isLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg
                    style={{
                      width: '20px',
                      height: '20px',
                      marginRight: '8px',
                      animation: 'spin 1s linear infinite',
                    }}
                    viewBox="0 0 24 24"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="#ffffff"
                      strokeWidth="4"
                      style={{ opacity: 0.3 }}
                    />
                    <path
                      fill="#ffffff"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      style={{ opacity: 0.8 }}
                    />
                  </svg>
                  Signing Up...
                </span>
              ) : (
                'Register'
              )}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              marginTop: '24px',
              fontSize: '14px',
              color: '#e5e7eb',
              fontFamily: "'Poppins', 'Arial', sans-serif",
            }}
          >
            Already have an account?{' '}
            <button
              onClick={handleLoginClick}
              style={{
                background: 'none',
                border: 'none',
                color: '#ff6b6b',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'color 0.2s ease, text-decoration 0.2s ease',
                fontFamily: "'Poppins', 'Arial', sans-serif",
              }}
              onMouseEnter={(e) => {
                e.target.style.color = '#e65c5c';
                e.target.style.textDecoration = 'underline';
              }}
              onMouseLeave={(e) => {
                e.target.style.color = '#ff6b6b';
                e.target.style.textDecoration = 'none';
              }}
            >
              Log In
            </button>
          </p>
        </div>
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            @media (forced-colors: active) {
              input, select, button {
                border: 1px solid CanvasText;
                background-color: Canvas;
                color: CanvasText;
              }
              button:disabled {
                background-color: GrayText;
              }
            }
          `}
        </style>
      </div>
    </GoogleOAuthProvider>
  );
}

export default SignUp;