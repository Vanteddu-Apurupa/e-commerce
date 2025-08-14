const Delivery = require('../model/deliveryModel');
const Order = require('../model/orderModel');


/**
 * Seller: update delivery info for their sold product in an order.
 * PUT /api/delivery/:deliveryId
 */
const updateDelivery = async (req, res) => {
  try {
    const { deliveryId } = req.params;
    const { status, currentLocation, expectedDeliveryDate, actualDeliveryDate } = req.body;

    const delivery = await Delivery.findById(deliveryId);
    if (!delivery) return res.status(404).json({ message: 'Delivery not found' });

    // Only the seller who owns this item can update
    if (delivery.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (status) delivery.status = status;
    if (currentLocation) delivery.currentLocation = currentLocation;
    if (expectedDeliveryDate) delivery.expectedDeliveryDate = expectedDeliveryDate;
    if (actualDeliveryDate) delivery.actualDeliveryDate = actualDeliveryDate;

    await delivery.save();
    res.status(200).json({ message: 'Delivery updated', delivery });
  } catch (err) {
    console.error('Error updating delivery:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Seller: get all their delivery records
 */
const getMyDeliveries = async (req, res) => {
  try {
    const deliveries = await Delivery.find({ seller: req.user._id }).populate('order item');
    res.status(200).json(deliveries);
  } catch (err) {
    console.error('Error fetching deliveries:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Buyer: view delivery info for their ordered item(s)
 */
const getDeliveryByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Only the buyer who placed the order can access
    if (order.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get all deliveries for this order
    const deliveries = await Delivery.find({ order: orderId }).populate('item seller');
    res.status(200).json(deliveries);
  } catch (err) {
    console.error('Error fetching delivery:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  updateDelivery,
  getMyDeliveries,
  getDeliveryByOrder
};