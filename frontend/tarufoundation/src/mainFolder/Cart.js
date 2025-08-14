import React, { useState, useEffect } from 'react';
import { ShoppingCart, X, ChevronLeft, ChevronRight, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './style.css';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:2014';

  const fetchCart = async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        setLoading(false);
        setError('Please login to view your cart');
        return;
      }

      const response = await axios.get(`${API_URL}/cart/getproducts`, {
        params: { buyerId: userId }
      });

      if (response.data && response.data.items) {
        setCartItems(response.data.items);
      } else {
        setCartItems([]);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
      setError('Failed to load cart items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleRemoveItem = async (productId) => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        navigate('/login');
        return;
      }

      await axios.delete(`${API_URL}/cart/remove`, {
        data: {
          productId,
          buyerId: userId,
        },
      });

      setCartItems(prevItems => prevItems.filter(item => item.product._id !== productId));
    } catch (err) {
      console.error('Error removing item:', err);
      alert('Failed to remove item from cart');
    }
  };

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        navigate('/login');
        return;
      }

      await axios.post(`${API_URL}/cart/add`, {
        productId,
        quantity: newQuantity,
        buyerId: userId
      });

      setCartItems(prevItems =>
        prevItems.map(item =>
          item.product._id === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    } catch (err) {
      console.error('Error updating quantity:', err);
      alert('Failed to update quantity');
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    setShowPaymentPopup(true);
  };

  const handleCOD = () => {
    setShowPaymentPopup(false);
    alert('Order placed successfully with Cash on Delivery');
  };

  const handleOnlinePayment = async () => {
    setShowPaymentPopup(false);
    const userId = localStorage.getItem('userId');
    if (!userId) {
      navigate('/login');
      return;
    }

    const totalAmount = calculateTotal();
    const user = {
      name: 'Customer', // You might want to fetch actual user details
      email: 'customer@example.com',
      contact: '1234567890'
    };

    const options = {
      key: "rzp_test_FmhSMoagxjdqsj",
      amount: totalAmount * 100, // Convert to paise
      currency: "INR",
      name: "Your Store Name",
      description: "Order Payment",
      handler: async function(response) {
        try {
          const requestData = {
            userId,
            amount: totalAmount,
            paymentId: response.razorpay_payment_id,
            cartItems: cartItems.map(item => ({
              productId: item.product._id,
              quantity: item.quantity,
              price: item.product.price
            }))
          };

          await axios.post(`${API_URL}/inserttrans`, requestData);
          alert(`Payment of Rs.${totalAmount}/- is Successful`);
          setCartItems([]); // Clear cart after successful payment
        } catch (error) {
          console.error('Error saving transaction:', error);
          alert('Payment successful but failed to save transaction. Please contact support.');
        }
      },
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.contact
      },
      notes: {
        address: "Customer Address"
      },
      theme: {
        color: "#8e3969"
      }
    };

    const pay = new window.Razorpay(options);
    pay.open();
  };

  if (loading) {
    return (
      <div className="cart-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cart-container">
        <div className="error-container">
          <p>{error}</p>
          <button onClick={fetchCart}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1 className="cart-title">Your Shopping Cart</h1>
      
      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <ShoppingCart size={48} className="empty-cart-icon" />
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything to your cart yet</p>
          <button 
            className="continue-shopping-btn"
            onClick={() => navigate('/shop')}
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map((item) => (
              <div key={item.product._id} className="cart-item">
                <div className="cart-item-image">
                  <img 
                    src={item.product.images?.[0] || 'https://via.placeholder.com/150'} 
                    alt={item.product.name}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/150';
                    }}
                  />
                </div>
                <div className="cart-item-details">
                  <h3>{item.product.name}</h3>
                  <p className="cart-item-seller">By {item.product.seller.fullname}</p>
                  <p className="cart-item-price">₹{item.product.price.toLocaleString()}</p>
                  
                  <div className="cart-item-quantity">
                    <button 
                      onClick={() => handleQuantityChange(item.product._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span>{item.quantity}</span>
                    <button 
                      onClick={() => handleQuantityChange(item.product._id, item.quantity + 1)}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  
                  <button 
                    className="remove-item-btn"
                    onClick={() => handleRemoveItem(item.product._id)}
                  >
                    <X size={16} /> Remove
                  </button>
                </div>
                <div className="cart-item-total">
                  ₹{(item.product.price * item.quantity).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          
          <div className="cart-summary">
            <div className="cart-total">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal ({cartItems.reduce((acc, item) => acc + item.quantity, 0)} items)</span>
                <span>₹{calculateTotal().toLocaleString()}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>FREE</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>₹{calculateTotal().toLocaleString()}</span>
              </div>
            </div>
            
            <button 
              className="checkout-btn"
              onClick={handleCheckout}
            >
              <CreditCard size={18} />
              Proceed to Checkout
            </button>
          </div>

          {showPaymentPopup && (
            <div className="payment-popup">
              <div className="payment-popup-content">
                <h2>Select Payment Method</h2>
                <button 
                  className="payment-option-btn"
                  onClick={handleCOD}
                >
                  Cash on Delivery
                </button>
                <button 
                  className="payment-option-btn"
                  onClick={handleOnlinePayment}
                >
                  Online Payment
                </button>
                <button 
                  className="payment-cancel-btn"
                  onClick={() => setShowPaymentPopup(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Cart;