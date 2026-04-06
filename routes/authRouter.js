const express = require('express');
const authController=require('./../controller/authController')
const router=express.Router();
router.route('/signup').post(authController.signup);
router.route('/login').post(authController.login);
router.route('/forgotPassword').post(authController.forgotpassword);
router.route('/resetPassword/:token').patch(authController.passwordReset);

module.exports=router;