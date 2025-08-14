const Payment = require('../model/paymentModel');
const Product = require('../model/productModel');
const User = require('../model/userModel');
const crypto = require('crypto');
const axios = require('axios');


const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

// 1. Create Payment Order
const initiatePayment = async (req, res) => {
  try {
    const { products, shippingAddress, paymentMethod } = req.body;
    const buyerId = req.user._id;

    // Validate input
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: 'Products array is required' });
    }

    // Calculate order amount
    let subtotal = 0;
    const productItems = [];
    let sellerId = null;

    for (const item of products) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ error: `Product ${item.productId} not found` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for product ${product.name}` 
        });
      }

      // Verify all products belong to same seller (for simplicity)
      if (sellerId && product.seller.toString() !== sellerId.toString()) {
        return res.status(400).json({ 
          error: 'All products must be from the same seller' 
        });
      }
      sellerId = product.seller;

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      productItems.push({
        product: item.productId,
        quantity: item.quantity,
        priceAtPurchase: product.price,
        name: product.name
      });
    }

    // Calculate shipping
    const shippingCharge = await calculateShippingCharge(shippingAddress.postalCode);
    const totalAmount = subtotal + shippingCharge;

    // Create payment record
    const payment = new Payment({
      orderId: `TARU-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      buyer: buyerId,
      seller: sellerId,
      products: productItems,
      subtotal,
      shippingCharge,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Initiated'
    });

    await payment.save();

    // For online payments, create Razorpay order
    if (paymentMethod !== 'COD') {
      const razorpayOrder = await createRazorpayOrder(payment);
      return res.status(201).json({
        payment,
        gatewayOrder: razorpayOrder
      });
    }

    // For COD, just return payment details
    res.status(201).json(payment);

  } catch (error) {
    console.error('Payment initiation error:', error);
    res.status(500).json({ error: 'Failed to initiate payment' });
  }
};

// 2. Verify Payment (Webhook)
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Validate signature
    const generatedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    // Update payment status
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        paymentStatus: 'Completed',
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        orderStatus: 'Processing',
        updatedAt: new Date()
      },
      { new: true }
    ).populate('products.product', 'name');

    if (!payment) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    // Update product stock
    await updateProductStock(payment.products);

    // TODO: Send order confirmation email

    res.status(200).json(payment);
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
};

// 3. Get Payment Details
const getPaymentDetails = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('buyer', 'fullname email phone')
      .populate('seller', 'fullname email phone')
      .populate('products.product', 'name images');

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Verify requester is either buyer or seller
    const isAuthorized = req.user._id.equals(payment.buyer._id) || 
                        req.user._id.equals(payment.seller._id) || 
                        req.user.role === 'admin';

    if (!isAuthorized) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }

    res.status(200).json(payment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payment details' });
  }
};

// 4. Get All Payments (Admin/Seller)
const getAllPayments = async (req, res) => {
  try {
    let query = {};
    
    // Sellers can only see their own payments
    if (req.user.role === 'seller') {
      query.seller = req.user._id;
    } 
    // Buyers can only see their payments
    else if (req.user.role === 'buyer') {
      query.buyer = req.user._id;
    }

    const payments = await Payment.find(query)
      .sort({ createdAt: -1 })
      .populate('buyer', 'fullname')
      .populate('products.product', 'name');

    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
};

// 5. Calculate Shipping Charge
const calculateShippingCharge = async (postalCode) => {
  // Implement your actual shipping logic
  // This is a simple example - replace with your real calculation
  const isRural = postalCode.startsWith('49'); // Chhattisgarh postal codes
  return isRural ? 50 : 100;
};

// Helper: Create Razorpay Order
const createRazorpayOrder = async (payment) => {
  const options = {
    amount: payment.totalAmount * 100, // Razorpay expects paise
    currency: 'INR',
    receipt: payment.orderId,
    payment_capture: 1
  };

  const response = await axios.post('https://api.razorpay.com/v1/orders', options, {
    auth: {
      username: RAZORPAY_KEY_ID,
      password: RAZORPAY_KEY_SECRET
    }
  });

  // Save Razorpay order ID to payment
  payment.razorpayOrderId = response.data.id;
  await payment.save();

  return {
    id: response.data.id,
    amount: response.data.amount,
    currency: response.data.currency,
    key: RAZORPAY_KEY_ID // Frontend needs this
  };
};

// Helper: Update Product Stock
const updateProductStock = async (products) => {
  const bulkOps = products.map(item => ({
    updateOne: {
      filter: { _id: item.product._id },
      update: { $inc: { stock: -item.quantity } }
    }
  }));

  await Product.bulkWrite(bulkOps);
};

module.exports = {
  initiatePayment,
  verifyPayment,
  getPaymentDetails,
  getAllPayments,
  calculateShippingCharge
};