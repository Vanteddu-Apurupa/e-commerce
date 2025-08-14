const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  item: { type: mongoose.Schema.Types.ObjectId, required: true }, // Refers to order.items._id
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Processing', 'In Transit', 'Delivered', 'Cancelled'], default: 'Processing' },
  currentLocation: { type: String },
  expectedDeliveryDate: { type: Date },
  actualDeliveryDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);