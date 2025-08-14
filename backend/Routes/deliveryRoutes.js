const express = require('express');
const router = express.Router();
const deliveryController = require('../Controller/deliveryController');
const authMiddleware = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');

// Seller: update delivery info for their sold product in an order
router.put('/:deliveryId', authMiddleware, role('seller'), deliveryController.updateDelivery);

// Seller: get all their delivery records
router.get('/mine', authMiddleware, role('seller'), deliveryController.getMyDeliveries);

// Buyer: view delivery info for their ordered item(s)
router.get('/order/:orderId', authMiddleware, role('buyer'), deliveryController.getDeliveryByOrder);

module.exports = router;