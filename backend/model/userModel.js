const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [function () { return this.provider === 'local'; }, 'Please provide a password'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
      validate: {
        validator: function (value) {
          return this.provider === 'local'
            ? /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(value)
            : true;
       

 },
        message:
          'Password must be at least 8 characters and include one uppercase letter, one lowercase letter, one number, and one special character.',
      },
    },
    phone: {
      type: String,
      required: [function () { return this.provider === 'local'; }, 'Please provide your phone number'],
      validate: {
        validator: function (v) {
          return /^[0-9]{10}$/.test(v);
        },
        message: props => `${props.value} is not a valid phone number!`,
      },
    },
    address: {
      street: { type: String, required: [function () { return this.provider === 'local'; }, 'Please provide street address'] },
      city: { type: String, required: [function () { return this.provider === 'local'; }, 'Please provide city'] },
      state: { type: String, required: [function () { return this.provider === 'local'; }, 'Please provide state'] },
      postalCode: { type: String, required: [function () { return this.provider === 'local'; }, 'Please provide postal code'] },
      country: { type: String, default: 'India' },
    },
    role: {
      type: String,
      enum: ['buyer', 'seller', 'admin'],
      default: 'buyer',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    provider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.pre('save', async function (next) {
  if (this.provider !== 'local' || !this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;