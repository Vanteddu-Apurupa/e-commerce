import React, { useState, useEffect } from 'react';
import './sellerstyle.css';  // Adjust path if needed


const SellerDashboard = () => {
    const [sellerData, setSellerData] = useState({});
    
      useEffect(() => {
        const storedData = localStorage.getItem('uname');
        if (storedData) {
          try {
            const parsed = JSON.parse(storedData);
            setSellerData(parsed);
          } catch (e) {
            // If it's not valid JSON, assume it's just a name
            setSellerData({ fullname: storedData });
            console.warn("Stored data was not JSON, used as plain string.");
          }
        }
      }, []);
  return (
    <div className="seller-dashboard">
      <h1>Seller Dashboard</h1>
      <p>Welcome to your dashboard! {sellerData.fullname}</p>
      {/* Additional components and features can be added here */}
    </div>
  );
}
export default SellerDashboard;