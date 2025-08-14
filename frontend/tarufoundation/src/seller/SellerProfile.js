import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './sellerstyle.css';

const SellerProfile = () => {
  const [sellerData, setSellerData] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: ''
    }
  });

  // Load seller data from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('user');
    console.log('Stored user data:', stored); // Debug: Check raw localStorage data
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        console.log('Parsed user data:', parsed); // Debug: Check parsed data
        setSellerData(parsed);
        setFormData({
          fullname: parsed.fullname || '',
          email: parsed.email || '',
          phone: parsed.phone || '',
          address: {
            street: parsed.address?.street || '',
            city: parsed.address?.city || '',
            state: parsed.address?.state || '',
            postalCode: parsed.address?.postalCode || '',
            country: parsed.address?.country || ''
          }
        });
        setError(null);
      } catch (err) {
        console.error('Error parsing user data:', err);
        setError('Invalid user data. Please log in again.');
        setSellerData(null);
      }
    } else {
      setError('No user data found. Please log in.');
      setSellerData(null);
    }
  }, []);

  // Handle input changes for the edit form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('address.')) {
      const addressField = name.split('.')[1];
      setFormData({
        ...formData,
        address: {
          ...formData.address,
          [addressField]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  // Update seller profile
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      console.log('Sending update request with data:', formData); // Debug: Check request payload
      const res = await axios.put(
        `http://localhost:2014/users/updateuser/${formData.email}`,
        formData,
        { withCredentials: true }
      );
      console.log('Update response:', res.data); // Debug: Check backend response
      if (res.data && typeof res.data === 'object') {
        const updatedData = {
          ...sellerData,
          ...formData, // Use formData to ensure all sent fields are updated
          address: { ...formData.address },
          role: res.data.role || sellerData.role,
          isVerified: res.data.isVerified ?? sellerData.isVerified,
          createdAt: res.data.createdAt || sellerData.createdAt
        };
        console.log('Merged updated data:', updatedData); // Debug: Check merged data
        setSellerData(updatedData);
        localStorage.setItem('user', JSON.stringify(updatedData));
        setEditing(false);
        setSuccess('Profile updated successfully!');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      console.error('Update error:', err);
      setError(err.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Delete seller profile
  const handleDeleteProfile = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This cannot be undone.')) return;
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.delete(`http://localhost:2014/users/deleteuser/${sellerData.email}`, {
        withCredentials: true,
      });
      localStorage.removeItem('user');
      setSellerData(null);
      setSuccess('Account deleted successfully.');
    } catch (err) {
      console.error('Delete error:', err);
      setError(err.response?.data?.message || 'Failed to delete profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Open edit modal
  const handleEditClick = () => {
    setEditing(true);
    setError(null);
    setSuccess(null);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditing(false);
    setFormData({
      fullname: sellerData?.fullname || '',
      email: sellerData?.email || '',
      phone: sellerData?.phone || '',
      address: {
        street: sellerData?.address?.street || '',
        city: sellerData?.address?.city || '',
        state: sellerData?.address?.state || '',
        postalCode: sellerData?.address?.postalCode || '',
        country: sellerData?.address?.country || ''
      }
    });
    setError(null);
    setSuccess(null);
  };

  // Handle re-login prompt
  const handleReLogin = () => {
    window.location.href = '/login'; // Adjust path if needed
  };

  if (error && !sellerData) {
    return (
      <div className="seller-profile-container">
        <div className="error-message">{error}</div>
        <div className="no-data">
          <button onClick={handleReLogin}>Go to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="seller-profile-container">
      <h1>Seller Profile</h1>
      
      {success && <div className="success-message">{success}</div>}
      {error && <div className="error-message">{error}</div>}
      
      {loading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      )}
      
      {/* Profile Display */}
      {sellerData && (
        <div className="profile-card">
          <div className="profile-item"><strong>Name:</strong> {sellerData.fullname || 'N/A'}</div>
          <div className="profile-item"><strong>Email:</strong> {sellerData.email || 'N/A'}</div>
          <div className="profile-item"><strong>Phone:</strong> {sellerData.phone || 'N/A'}</div>
          <div className="profile-item"><strong>Role:</strong> {sellerData.role || 'N/A'}</div>
          <div className="profile-item"><strong>Verified:</strong> {sellerData.isVerified ? 'Yes' : 'No'}</div>
          <div className="profile-item">
            <strong>Address:</strong>
            <div className="address-details">
              <div>{sellerData.address?.street || 'N/A'}</div>
              <div>{sellerData.address?.city || 'N/A'}, {sellerData.address?.state || 'N/A'}</div>
              <div>{sellerData.address?.postalCode || 'N/A'}, {sellerData.address?.country || 'N/A'}</div>
            </div>
          </div>
          <div className="profile-item">
            <strong>Account Created:</strong> {sellerData.createdAt ? new Date(sellerData.createdAt).toLocaleString() : 'N/A'}
          </div>
          <div className="profile-actions">
            <button onClick={handleEditClick}>Edit Profile</button>
            <button className="delete-btn" onClick={handleDeleteProfile}>Delete Account</button>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editing && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Edit Profile</h2>
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullname"
                  value={formData.fullname}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  disabled
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Street</label>
                <input
                  type="text"
                  name="address.street"
                  value={formData.address.street}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    name="address.city"
                    value={formData.address.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="address.state"
                    value={formData.address.state}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Postal Code</label>
                  <input
                    type="text"
                    name="address.postalCode"
                    value={formData.address.postalCode}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    name="address.country"
                    value={formData.address.country}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="cancel-btn" onClick={handleCancelEdit}>
                  Cancel
                </button>
                <button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProfile;