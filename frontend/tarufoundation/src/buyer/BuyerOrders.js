import React, {  useState } from 'react';
import './buyerstyle.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const BuyerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:2014';
  const navigate = useNavigate();
const fetchOrders = async () => {
  try {
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');
    
    if (!userId || !token) {
      setLoading(false);
      setError('Please login to view your orders');
      navigate('/login'); // Redirect to login if not authenticated
      return;
    }

    const response = await axios.get(`${API_URL}/orders/myorders`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setOrders(response.data);
  } catch (err) {
    console.error('Error fetching orders:', err);
    if (err.response && err.response.status === 401) {
      setError('Session expired. Please login again.');
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      navigate('/login');
    } else {
      setError('Failed to load orders');
    }
  } finally {
    setLoading(false);
  }
};

  const handleUpdateAddress = async (orderId) => {
    const newAddress = prompt('Enter new shipping address:');
    if (!newAddress) return;

    try {
      const response = await axios.patch(
        `${API_URL}/orders/${orderId}/update-contact`,
        { shippingAddress: newAddress },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      alert(response.data.message);
      fetchOrders(); // Refresh orders after update
    } catch (err) {
      console.error('Error updating address:', err);
      alert('Failed to update address. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="orders-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-container">
        <div className="error-container">
          <p>{error}</p>
          <button onClick={fetchOrders}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <h1>Your Orders</h1>
      {orders.length === 0 ? (
        <div className="empty-orders">
          <h2>No orders found</h2>
          <p>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <ul className="orders-list">
          {orders.map((order) => {
            const orderDate = new Date(order.createdAt);
            const currentDate = new Date();
            const daysElapsed = Math.floor(
              (currentDate - orderDate) / (1000 * 60 * 60 * 24)
            );

            return (
              <li key={order._id} className="order-item">
                <h3>Order ID: {order._id}</h3>
                <div>
                  <strong>Products:</strong>{' '}
                  {order.items.map((item) => item.product.name).join(', ')}
                </div>
                <div>
                  <strong>Delivery Type:</strong> {order.deliveryType}
                </div>
                <div>
                  <strong>Shipping Address:</strong> {order.shippingAddress}
                </div>
                <div>
                  <strong>Status:</strong> {order.status}
                </div>
                {daysElapsed <= 4 && (
                  <button
                    className="update-address-btn"
                    onClick={() => handleUpdateAddress(order._id)}
                  >
                    Update Address
                  </button>
                )}
                {daysElapsed > 4 && (
                  <p className="update-expired">
                    Address update period has expired.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default BuyerOrders;