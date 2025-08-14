// const jwt = require('jsonwebtoken');
// const User = require('../model/userModel');

// const authMiddleware = async (req, res, next) => {
//   try {
//     const token = req.cookies.token;
//     if (!token) {
//       return res.status(401).json({ message: 'Unauthorized: No token provided' });
//     }

//     const decoded = jwt.verify(token, 'mysecretkeyProjectps6');
//     const user = await User.findById(decoded.id).select('-password'); // Never expose password
//     if (!user) {
//       return res.status(401).json({ message: 'Unauthorized: User not found' });
//     }

//     req.user = user; // User object without password
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: 'Unauthorized: Invalid token' });
//   }
// };

// module.exports = authMiddleware;

// // const jwt = require('jsonwebtoken');
// // const User = require('../model/userModel');

// // const protect = async (req, res, next) => {
// //   let token = req.cookies.token ;

// //   if (!token) {
// //     return res.status(401).json({ message: 'No token provided, authorization denied' });
// //   }

// //   try {
// //     const decoded = jwt.verify(token, 'mysecretkeyProjectps6'); //mysecretkeyProjectps6=> secret key
// //     req.user = await User.findById(decoded.id).select('-password');
// //     if (!req.user) {
// //       return res.status(404).json({ message: 'User not found' });
// //     }
// //     next();
// //   } catch (err) {
// //     console.error('Token verification failed:', err);
// //     res.status(401).json({ message: 'Token is not valid' });
// //   }
// // };

// // module.exports = protect;

const jwt = require('jsonwebtoken');
const User = require('../model/userModel');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token; // Ensure token is retrieved from cookies
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    // Use a secure secret key from environment variables
    const decoded = jwt.verify(token,  'mysecretkeyProjectps6');
    const user = await User.findById(decoded.id).select('-password'); // Never expose password
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: User not found' });
    }

    req.user = user; // Attach user object to request
    next(); // Proceed to next middleware or route handler
  } catch (err) {
    console.error('Token verification failed:', err); // Debug log
    return res.status(401).json({ message: 'Unauthorized: Invalid token' });
  }
};

module.exports = authMiddleware;