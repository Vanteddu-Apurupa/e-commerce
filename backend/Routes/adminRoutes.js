const express = require('express');
const router = express.Router();
const adminController = require('../Controller/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');

// Only admin can view/update these
router.get('/buyers', authMiddleware, role('admin'), adminController.getAllBuyers);
router.get('/sellers', authMiddleware, role('admin'), adminController.getAllSellers);

// Delivery tracking
router.get('/order/buyer-order', authMiddleware, role('admin'), adminController.getAllBuyersOrders);
router.put('/order/seller-order', authMiddleware, role('admin'), adminController.getAllSellersOrders);
router.get('/order//delivery', authMiddleware, role('admin'), adminController.getAllDeliveries);
module.exports = router;

// getAllBuyers,
//  getAllSellers,
//  getAllBuyersOrders,
//  getAllSellersOrders,
//  getAllDeliveries