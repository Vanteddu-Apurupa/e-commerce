const express = require('express');
const router = express.Router();
const userController = require('../Controller/userController');

router.post('/insertuser', userController.insertuser);
router.get('/getuser', userController.getuser);
router.delete('/deleteuser/:email', userController.deleteuser);
router.put('/updateuser/:email', userController.updateuser);
router.post('/login', userController.checkuserlogin);
router.post('/auth/google', userController.googleLogin);
router.get('/auth/google', userController.googleAuth);
router.get('/auth/google/callback', userController.googleAuthCallback, userController.handleGoogleCallback);
router.get('/filteruser', userController.filteruserbyname);

module.exports = router;