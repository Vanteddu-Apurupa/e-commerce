const user = require('../model/userModel');
const jwt = require('jsonwebtoken');
const passport = require('passport');

const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email'],
});

const googleAuthCallback = passport.authenticate('google', {
  failureRedirect: '/users/login',
  session: false,
});

const handleGoogleCallback = async (req, res) => {
  try {
    const user = req.user;
    const token = jwt.sign({ id: user._id }, 'mysecretkeyProjectps6', { expiresIn: '1d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.redirect('http://localhost:3000/' + user.role + '/');
  } catch (err) {
    console.error('Google auth error:', err);
    res.redirect('http://localhost:3000/login');
  }
};

const insertuser = async (req, res) => {
  try {
    const input = req.body;
    const newUser = new user(input);
    await newUser.save();
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getuser = async (req, res) => {
  try {
    const users = await user.find();
    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteuser = async (req, res) => {
  try {
    const useremail = req.params.email;
    const deletedUser = await user.findOne({ email: useremail });
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    await user.deleteOne({ email: useremail });
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateuser = async (req, res) => {
  try {
    const userEmail = req.params.email;
    const updatedData = req.body;
    const updatedUser = await user.findOneAndUpdate({ email: userEmail }, updatedData, { new: true });
    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ message: 'User updated successfully', user: updatedUser });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const checkuserlogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const u = await user.findOne({ email }).select('+password');

    if (!u || !(await u.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: u._id }, 'mysecretkeyProjectps6', { expiresIn: '1d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.status(200).json({ message: 'Login successful', u,token });
  } catch (err) {
    console.error('Error during login:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client('88424138298-ugvsn5606jt8phnk9321tc5i09ae63jl.apps.googleusercontent.com');
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: '88424138298-ugvsn5606jt8phnk9321tc5i09ae63jl.apps.googleusercontent.com',
    });
    const payload = ticket.getPayload();

    let user = await user.findOne({ email: payload.email });

    if (!user) {
      user = new user({
        fullname: payload.name,
        email: payload.email,
        isVerified: true,
        provider: 'google',
        role: 'buyer',
      });
      await user.save();
    }

    const token = jwt.sign({ id: user._id }, 'mysecretkeyProjectps6', { expiresIn: '1d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.status(200).json({ message: 'Google login successful', user });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ message: 'Google login failed' });
  }
};

const filteruserbyname = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) {
      return res.status(400).json({ message: 'Name parameter is required' });
    }
    const users = await user.find({ fullname: { $regex: name, $options: 'i' } });
    if (users.length === 0) {
      return res.status(404).json({ message: 'No users found with that name' });
    }
    res.status(200).json(users);
  } catch (error) {
    console.error('Error filtering users:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  insertuser,
  getuser,
  deleteuser,
  updateuser,
  checkuserlogin,
  filteruserbyname,
  googleAuth,
  googleAuthCallback,
  handleGoogleCallback,
  googleLogin,
};