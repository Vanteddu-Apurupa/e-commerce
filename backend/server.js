const express = require('express');
const app = express();
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const passport = require('passport');


const dburl = 'mongodb://localhost:27017/ps6commerce';
mongoose.connect(dburl)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error(' MongoDB Error:', err));

app.use(passport.initialize());

app.use(express.json());
app.use(cookieParser());
const corsOptions = {
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

//app.use(cors(corsOptions));

const userRouter = require('./Routes/userRoute');
app.use('/users', userRouter);
const productRouter = require('./Routes/productRoute');
app.use('/products', productRouter);
const orderRouter = require('./Routes/orderRoutes');
app.use('/orders', orderRouter);
const cartRouter = require('./Routes/cartRoutes');
app.use('/cart', cartRouter);
const deliveryRoutes = require('./Routes/deliveryRoutes');
app.use('/api/delivery', deliveryRoutes);

const port = 2014;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});