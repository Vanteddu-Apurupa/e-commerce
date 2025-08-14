const express = require('express');
const router = express.Router();
const productController = require('../Controller/productController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/create', authMiddleware,productController.createProduct); //http://localhost:2014/products/create
router.get('/viewall',productController.getAllProducts); //http://localhost:2014/products/viewall
router.put('/update/:id',authMiddleware,productController.updateProduct); //http://localhost:2014/products/update/:id (replace :id with id from database),in header add cookie with value as token=(cookie_text can be taken from postman cookies section when logged in )
router.get('/view/:id',authMiddleware,productController.getProductById);  //http://localhost:2014/products/view/:id (replace :id with similar to this when user gets registered as seller id will be generated==684337fcd4d17f86189b6d01 ), in header add cookie with value as token=(cookie_text can be taken from postman cookies section when logged in )
router.delete('/delete/:id',authMiddleware,productController.deleteProduct); //do the same like view by id (http://localhost:2014/products/delete/:id (:id can be of this type=>684337fcd4d17f86189b6d01)
router.get('/seller/products', authMiddleware, productController.getSellerProducts);
module.exports = router;
