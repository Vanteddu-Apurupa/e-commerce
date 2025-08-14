const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true },
      priceAtPurchase: { type: Number, required: true },
      seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    }
  ],
  totalAmount: { type: Number, required: true },
  shippingAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  phone: { type: String, required: true },
  status: { type: String, default: 'Ordered' },
  paymentStatus: { type: String, default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);



// // const mongoose = require('mongoose');

// // const orderItemSchema = new mongoose.Schema({
// //   product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
// //   quantity: { type: Number },
// //   priceAtPurchase: { type: Number },
// //   seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // Add seller reference
// // });

// // const orderSchema = new mongoose.Schema({
// //   buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
// //   items: [orderItemSchema],
// //   totalAmount: Number,
// //   status: { type: String, enum: ['Ordered', 'Shipped', 'Cancelled', 'Delivered'], default: 'Ordered' },
// //   createdAt: { type: Date, default: Date.now }
// // });

// // module.exports = mongoose.model('Order', orderSchema);
// const mongoose = require('mongoose');

// const orderItemSchema = new mongoose.Schema({
//   product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
//   quantity: { type: Number },
//   priceAtPurchase: { type: Number },
//   seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
// });

// const orderSchema = new mongoose.Schema({
//   buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   items: [orderItemSchema],
//   totalAmount: Number,
//   status: { type: String, enum: ['Ordered', 'Shipped', 'Cancelled', 'Delivered'], default: 'Ordered' },
//   shippingAddress: { type: String },   // add for order-level address
//   phone: { type: String },             // add for order-level phone
//   paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
//   createdAt: { type: Date, default: Date.now }
// });

// module.exports = mongoose.model('Order', orderSchema);