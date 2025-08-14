import React, { useState, useEffect } from 'react';
import './buyerstyle.css';

function BuyerProfile() {
  const [buyerData, setBuyerData] = useState(null);

  useEffect(() => {
    const storedData = localStorage.getItem('user');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData); // parse full object
        setBuyerData(parsed);
      } catch (e) {
        console.warn('Stored data was not valid JSON:', e);
        setBuyerData(null);
      }
    }
  }, []);

  if (!buyerData) {
    return <div>No buyer data found.</div>;
  }

  const address = buyerData.address || {};

  return (
    <div
      className="buyer-profile"
      style={{
        maxWidth: 500,
        margin: '2rem auto',
        padding: 24,
        border: '1px solid #ccc',
        borderRadius: 8
      }}
    >
      <h2>Buyer Profile</h2>
      <div>
        <strong>Name:</strong> {buyerData.fullname || 'N/A'}
      </div>
      <div>
        <strong>Email:</strong> {buyerData.email || 'N/A'}
      </div>
      <div>
        <strong>Phone:</strong> {buyerData.phone || 'N/A'}
      </div>
      <div>
        <strong>Role:</strong> {buyerData.role || 'N/A'}
      </div>
      <div>
        <strong>Verified:</strong> {buyerData.isVerified ? 'Yes' : 'No'}
      </div>
      <div style={{ marginTop: 16 }}>
        <strong>Address:</strong>
        <div style={{ marginLeft: 16 }}>
          <div>{address.street || ''}</div>
          <div>
            {address.city || ''}, {address.state || ''}
          </div>
          <div>
            {address.postalCode || ''}, {address.country || ''}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <strong>Account Created:</strong>{' '}
        {buyerData.createdAt ? new Date(buyerData.createdAt).toLocaleString() : 'N/A'}
      </div>
    </div>
  );
}

export default BuyerProfile;
