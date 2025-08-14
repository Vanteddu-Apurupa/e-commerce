const Product = require('../model/productModel');

const createProduct = async (req, res) => {
  try {
    const user = req.user; // from authMiddleware

    if (user.role !== 'seller') {
      return res.status(403).json({ message: 'Only sellers can create products' });
    }

    const productData = {
      ...req.body,
      seller: user._id
    };

    const product = new Product(productData);
    await product.save();

    res.status(201).json({ message: 'Product created successfully', product });
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const user = req.user;
    const productId = req.params.id;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Only the seller who created the product can update it
    if (product.seller.toString() !== user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to update this product' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(productId, req.body, { new: true });

    res.status(200).json({ message: 'Product updated successfully', product: updatedProduct });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate('seller', 'fullname');
    res.status(200).json(products);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
// const getSellerProducts = async (req, res) => {
//   try {
//     const sellerId = req.user._id;
//     const products = await Product.find({ seller: sellerId });
//     res.status(200).json(products);
//   } catch (err) {
//     console.error('Error fetching seller products:', err);
//     res.status(500).json({ message: 'Internal server error' });
//   }
// };

const getSellerProducts = async (req, res) => {
  try {
    const sellerId = req.user._id; // Retrieve seller ID from authenticated user
    console.log('Seller ID:', sellerId); // Debug log

    // Query products for this seller
    const products = await Product.find({ seller: sellerId });
    console.log('Found Products:', products); // Debug log

    res.status(200).json(products); // Respond with products
  } catch (err) {
    console.error('Error fetching seller products:', err); // Debug log
    res.status(500).json({ message: 'Internal server error' });
  }
};


const getProductById = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId).populate('seller', 'fullname email'); // populate seller details, used to display seller information in product details of only fullname and email
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const user = req.user;
    const productId = req.params.id;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Only the seller who created the product can delete it
    if (product.seller.toString() !== user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to delete this product' });
    }

    await Product.findByIdAndDelete(productId);
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {createProduct,updateProduct,getAllProducts,getProductById,deleteProduct,getSellerProducts};
