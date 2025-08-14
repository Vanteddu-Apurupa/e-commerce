const express = require('express');
const router = express.Router();
const cartController = require('../Controller/cartController');

router.post('/add',  cartController.addToCart);
router.get('/getproducts',  cartController.getCart);
router.delete('/remove', cartController.removeFromCart);

module.exports = router;