const User = require('../model/userModel');
const Order = require('../model/orderModel');
const Delivery = require('../model/deliveryModel');

/**
 * Get all registered buyers (role: 'buyer')
 */
const getAllBuyers = async (req, res) => {
  try {
    const buyers = await User.find({ role: 'buyer' }).select('-password');
    res.status(200).json(buyers);
  } catch (err) {
    console.error('Error fetching buyers:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get all registered sellers (role: 'seller')
 */
const getAllSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: 'seller' }).select('-password');
    res.status(200).json(sellers);
  } catch (err) {
    console.error('Error fetching sellers:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get all orders placed by buyers (with product and seller info for each order)
 */
const getAllBuyersOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('buyer', 'fullname email phone address')
      .populate({
        path: 'items.product',
        select: 'name price seller',
        populate: { path: 'seller', select: 'fullname email phone address' }
      });

    res.status(200).json(orders);
  } catch (err) {
    console.error('Error fetching buyers orders:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * For each seller, show orders they received (with buyer and product info)
 */
const getAllSellersOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('buyer', 'fullname email phone address')
      .populate({
        path: 'items.product',
        select: 'name price seller',
        populate: { path: 'seller', select: 'fullname email phone address' }
      });

    // Group sales by seller
    const sellersMap = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!item.product || !item.product.seller) return;
        const sellerId = item.product.seller._id.toString();
        if (!sellersMap[sellerId]) {
          sellersMap[sellerId] = {
            seller: item.product.seller,
            ordersReceived: []
          };
        }
        sellersMap[sellerId].ordersReceived.push({
          orderId: order._id,
          buyer: order.buyer,
          product: item.product.name,
          price: item.priceAtPurchase,
          quantity: item.quantity,
          orderStatus: order.status,
          orderedAt: order.createdAt
        });
      });
    });

    res.status(200).json(Object.values(sellersMap));
  } catch (err) {
    console.error('Error fetching sellers’ orders:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Admin: get all delivery records (with order, item, and seller info)
 */
const getAllDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find().populate('order item seller');
    res.status(200).json(deliveries);
  } catch (err) {
    console.error('Error fetching deliveries:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAllBuyers,
  getAllSellers,
  getAllBuyersOrders,
  getAllSellersOrders,
  getAllDeliveries
};