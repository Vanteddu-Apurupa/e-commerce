const express = require('express');
const router = express.Router();
const orderController = require('../Controller/orderController');
const authMiddleware = require('../middleware/authMiddleware');

// Place an order
router.post('/place', authMiddleware, orderController.placeOrder);

// Fetch orders for a user
router.get('/myorders', authMiddleware, orderController.getOrdersByUser);

// Update contact information for an order
router.patch('/:id/update-contact', authMiddleware, orderController.updateOrderContact);

module.exports = router;