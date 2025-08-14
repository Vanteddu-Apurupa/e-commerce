import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

function Login({ onLogin }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
    setErrors((prevErrors) => ({ ...prevErrors, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = { email: '', password: '' };
    let isValid = true;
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
    }
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const res = await axios.post('http://localhost:2014/users/login', formData, {
        withCredentials: true,
      });
      toast.success(res.data.message || 'Login successful');

      const user = res.data.u;
      const userRole = user.role;
      const token = res.data.token; 
      localStorage.setItem('token',token);
      localStorage.setItem('role', userRole);
      localStorage.setItem('userId', user._id);
      localStorage.setItem('email', user.email);
      localStorage.setItem('uname', user.fullname);
      localStorage.setItem('user', JSON.stringify(user));

      if (onLogin) onLogin(userRole);

      navigate(`/${userRole}/`);
    } catch (error) {
      console.error('Login failed:', error);
      toast.error(error.response?.data?.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const responseGoogle = async (credentialResponse) => {
    try {
      setIsLoading(true);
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

      navigate(`/${userRole}/`);
    } catch (error) {
      console.error('Google login failed:', error);
      toast.error('Google login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupClick = () => {
    navigate('/signup');
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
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
            Log In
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
            Access your Taru Foundation account
          </p>

          <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
            <GoogleLogin
              onSuccess={responseGoogle}
              onError={() => {
                console.error('Google login failed');
                toast.error('Google login failed. Please try again.');
              }}
              text="Continue with Google"
              shape="rectangular"
              theme="filled_black"
              width="300px"
            />
          </div>

          <p style={{ textAlign: 'center', color: '#e5e7eb', margin: '20px 0', fontSize: '14px' }}>
            ──── OR ────
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={handleForgotPassword}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#4ecdc4',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'color 0.2s ease, text-decoration 0.2s ease',
                  fontFamily: "'Poppins', 'Arial', sans-serif",
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = '#45b7aa';
                  e.target.style.textDecoration = 'underline';
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = '#4ecdc4';
                  e.target.style.textDecoration = 'none';
                }}
              >
                Forgot Password?
              </button>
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
                  Logging In...
                </span>
              ) : (
                'Sign In'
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
            New to Taru Foundation Marketplace?{' '}
            <button
              onClick={handleSignupClick}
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
              Create an Account
            </button>
          </p>
        </div>
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </div>
    </GoogleOAuthProvider>
  );
}

export default Login;