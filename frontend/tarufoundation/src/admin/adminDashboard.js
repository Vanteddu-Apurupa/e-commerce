import React from "react";
import { useState, useEffect } from "react";

const AdminDashboard = () => {
  const [adminData, setAdminData] = useState({});
  
  useEffect(() => {
    const storedData = localStorage.getItem('uname');
    if (storedData) {
    try {
      const parsed = JSON.parse(storedData);
      setAdminData(parsed);
    } catch (e) {
   
      setAdminData({ fullname: storedData });
      console.warn("Stored data was not JSON, used as plain string.");
    }
    }
  }, []);
  return (
  <div>
    <h1>Admin Dashboard</h1>
    <p>Welcome to the admin dashboard. Here you can manage the application.</p>
    <h4>Welcome {adminData.fullname}</h4>
  </div>
  );
};

export default AdminDashboard;
