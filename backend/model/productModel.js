const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: 
  { 
    type: String,
     required: true,
      trim: true 
  },
  description: { 
    type: String,
     required: true 
    },
  price: {
     type: Number,
      required: true,
       min: 0 
      },
  category: { 
    type: String, 
    required: true 
  },
  stock:{
    type : Number,
    required:true,
    min:1
  },
  images: [{
     type: [String],
     required:true
    
    }],
  seller: {
     type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true 
    },
 
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

productSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
