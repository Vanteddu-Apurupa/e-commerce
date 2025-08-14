const Cart = require('../model/cartModel');
const Product = require('../model/productModel');
const User = require('../model/userModel'); // Assuming you have a user model for validation

// Add product to cart
const addToCart = async (req, res) => {
  const { productId, quantity, buyerId } = req.body;

  // Validate buyerId and productId
  if (!buyerId || !productId) {
    console.error(`Invalid Input: Buyer ID (${buyerId}), Product ID (${productId})`);
    return res.status(400).json({ message: 'Buyer ID and Product ID are required' });
  }

  try {
    // Check if buyer exists
    const buyerExists = await User.exists({ _id: buyerId, role: 'buyer' });
    console.log(`Buyer Exists Check: ${buyerExists}`);
    if (!buyerExists) {
      console.error(`Unauthorized: Invalid Buyer ID (${buyerId})`);
      return res.status(403).json({ message: 'Unauthorized: Invalid Buyer ID' });
    }

    let cart = await Cart.findOne({ buyer: buyerId });

    if (!cart) {
      cart = new Cart({ buyer: buyerId, items: [] });
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity || 1;
    } else {
      cart.items.push({ product: productId, quantity: quantity || 1 });
    }

    cart.updatedAt = Date.now();
    await cart.save();

    res.status(200).json({ message: 'Product added to cart', cart });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// View all items in a cart
const getCart = async (req, res) => {
  const { buyerId } = req.query;

  // Validate buyerId
  if (!buyerId) {
    return res.status(400).json({ message: 'Buyer ID is required' });
  }

  try {
    // Check if buyer exists
    const buyerExists = await User.exists({ _id: buyerId, role: 'buyer' });
    if (!buyerExists) {
      return res.status(403).json({ message: 'Unauthorized: Invalid Buyer ID' });
    }

    // Fetch cart and populate product along with seller details
    const cart = await Cart.findOne({ buyer: buyerId })
      .populate({
        path: 'items.product',
        populate: {
          path: 'seller',
          select: 'fullname', // Populate only the fullname of the seller
        },
      });

    if (!cart) {
      return res.status(200).json({ message: 'No items in the cart', items: [] });
    }

    res.status(200).json(cart);
  } catch (error) {
    console.error('View all cart error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Remove an item from the cart (DELETE method)
const removeFromCart = async (req, res) => {
  const { buyerId, productId } = req.body; // or req.params if you prefer

  if (!buyerId || !productId) {
    return res.status(400).json({ message: 'Buyer ID and Product ID are required' });
  }

  try {
    const buyerExists = await User.exists({ _id: buyerId, role: 'buyer' });
    if (!buyerExists) {
      return res.status(403).json({ message: 'Unauthorized: Invalid Buyer ID' });
    }

    const cart = await Cart.findOne({ buyer: buyerId });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    // Remove the item
    cart.items = cart.items.filter(item => item.product.toString() !== productId);
    cart.updatedAt = Date.now();
    await cart.save();

    res.status(200).json({ message: 'Item removed from cart', cart });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
// Export the functions
module.exports = { addToCart, getCart, removeFromCart };
