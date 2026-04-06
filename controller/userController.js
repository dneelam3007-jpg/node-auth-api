const { isRgbColor } = require('validator')
const User = require('./../models/usermodel')
const asyncErrorHandler = require('./../utils/asyncErrorHandler')
const customerror = require('./../utils/customerror')
const jwt = require('jsonwebtoken')
const util = require('util')
const sendEmail = require('./../utils/email')
const crypto = require('crypto')
const authController=require('./authController')


exports.getAllUsers=asyncErrorHandler(async(req,res,next)=>{
    const users=await User.find();
    res.status(200).json({
        status:"success",
        result:users.length,
        data:{
            users
        }
    })
})
const filterReqObj=(obj,...allowedFields)=>{
    const newObj={};
    Object.keys(obj).forEach(prop=>{
        if(allowedFields.includes(prop))
            newObj[prop]=obj[prop];
    })
    return newObj;
}

exports.updatePassword=asyncErrorHandler(async(req,res,next)=>{
//getting user data from database
const user=await User.findById(req.user._id).select('+password');
if (!user) {
    return next(new customerror('User not found', 404));
}
//check if the supplied current password is correct
if(!(await user.comparepasswordindb(req.body.currentpassword,user.password))){
return next(new customerror(`The current password you provided is wrong`,401))

}
user.password=req.body.password,
user.confirmpassword=req.body.confirmpassword
await user.save();
authController.createSendResponse(user,200,res)



})
exports.updateMe=asyncErrorHandler(async(req,res,next)=>{
    if(req.body.password||req.body.confirmpassword){
        return next(new customerror('You cannot update your password using this endpoint',400))
    }
    const filterobj=filterReqObj(req.body,'name','email')
    //update the user details
    const updateduser=await User.findByIdAndUpdate(req.user.id,filterobj,{runValidators:true,new:true});
    res.status(200).json({
        status:'success',
        data:{user:updateduser}
    })
   
})
exports.deleteMe=asyncErrorHandler(async(req,res,next)=>{
    await User.findByIdAndUpdate(req.user.id,{active:false});
    res.status(204).json({
        status:'success',
        data:null
    })
})