const Order = require('../model/orderModel');
const Cart = require('../model/cartModel');
const Delivery = require('../model/deliveryModel');
const User = require('../model/userModel');

/**
 * Place an order
 */
const placeOrder = async (req, res) => {
  const userId = req.user._id; // Assuming authentication middleware sets req.user
  const { shippingAddress, phone, deliveryType } = req.body;

  try {
    // Fetch the user's cart
    const cart = await Cart.findOne({ buyer: userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Calculate total amount and prepare order items
    let totalAmount = 0;
    const orderItems = cart.items.map(item => {
      totalAmount += item.quantity * item.product.price;
      return {
        product: item.product._id,
        quantity: item.quantity,
        priceAtPurchase: item.product.price,
        seller: item.product.seller,
      };
    });

    // Create a new order
    const order = new Order({
      buyer: userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      phone,
      deliveryType,
      status: 'Ordered',
      paymentStatus: 'Pending',
    });

    await order.save();

    // Create delivery records for the order items
    const deliveries = await Promise.all(
      orderItems.map(async item => {
        const delivery = new Delivery({
          order: order._id,
          item: item._id,
          seller: item.seller,
          status: 'Processing',
          expectedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 days
        });
        return await delivery.save();
      })
    );

    // Clear the cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: 'Order placed successfully',
      order,
      deliveries,
    });
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Fetch orders for a user
 */
const getOrdersByUser = async (req, res) => {
  try {
    // Verify the user is authenticated
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const orders = await Order.find({ buyer: req.user._id })
      .populate('items.product')
      .populate('deliveryType');

    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Update contact information for an order
 */
const updateOrderContact = async (req, res) => {
  const { id } = req.params;
  const { shippingAddress, phone } = req.body;

  try {
    const order = await Order.findOne({ _id: id, buyer: req.user._id });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if the order is within the allowed update period (4 days)
    const orderDate = new Date(order.createdAt);
    const currentDate = new Date();
    const daysElapsed = (currentDate - orderDate) / (1000 * 60 * 60 * 24);

    if (daysElapsed > 4) {
      return res.status(400).json({ message: 'Contact update period has expired' });
    }

    if (shippingAddress) {
      order.shippingAddress = shippingAddress;
    }
    if (phone) {
      order.phone = phone;
    }

    await order.save();

    res.status(200).json({ message: 'Contact updated successfully', order });
  } catch (error) {
    console.error('Error updating contact information:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  placeOrder,
  getOrdersByUser,
  updateOrderContact,
};