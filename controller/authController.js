const { isRgbColor } = require('validator')
const User = require('./../models/usermodel')
const asyncErrorHandler = require('./../utils/asyncErrorHandler')
const customerror = require('./../utils/customerror')
const jwt = require('jsonwebtoken')
const util = require('util')
const sendEmail = require('./../utils/email')
const crypto = require('crypto')

const signToken = id => {
    console.log("JWT Expiry:", process.env.LOGIN_Expires); // 👈 add this
    return jwt.sign({ id }, process.env.SECRET_STR, {
        expiresIn: process.env.LOGIN_Expires
    })
}

const createSendResponse=(user,statusCode,res)=>{
    const token = signToken(user._id)
    const options = {
   expires:  new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    httpOnly: true
};
    if (process.env.NODE_ENV==='production')
        options.secure=true;
    res.cookie('jwt',token,options)
    user.password=undefined;
    res.status(201).json({
        statusCode: "success",
        //sending token back to the client
        token,
        data: {
            user
        }
    }) 
}



exports.signup = asyncErrorHandler(async (req, res, next) => {
    const newUser = await User.create(req.body);
    //define payload and signature
    createSendResponse(newUser,201,res)
   

});
exports.login = asyncErrorHandler(async (req, res, next) => {
    const email = req.body.email;
    const password = req.body.password;
    if (!email || !password) {
        const error = new customerror('Please provide emailid and password for kogin', 404);
        return next(error);


    }
    const user = await User.findOne({ email: email }).select('+password');
    //const ismatch=await user.comparepasswordindb(password,user.password)
    if (!user || !(await user.comparepasswordindb(password, user.password))) {
        const error = new customerror('Incorrect email or password', 400)
        return next(error);
    }
    createSendResponse(user,200,res)
    
})

exports.protect = asyncErrorHandler(async (req, res, next) => {
    //1.Read the token & check if it exist
    const testtoken = req.headers.authorization
    let token;
    if (testtoken && testtoken.startsWith('Bearer')) {
        token = testtoken.split(' ')[1]
    }
    if (!token) {
        return next(new customerror('You are not logged in!', 401))
    }

    //2. Validate the token
    const decodedToken = await util.promisify(jwt.verify)(token, process.env.SECRET_STR);
    console.log(decodedToken);
    //3.If the user exists
    const user = await User.findById(decodedToken.id);
    if (!user) {
        const error = new customerror('The user with given token does not exist', 401);
        return next(error);
    }

    //4.If the user changed password after the token was issued
    if (await user.isPasswordChanged(decodedToken.iat)) {
        const error = new customerror('The password has been changed recently. Please login again', 401)
        return next(error);
    }

    //5. Allow user to access route
    req.user = user;
    next();
}
)
exports.restrict = (role) => {
    return (req, res, next) => {
        if (req.user.role !== role) {
            const error = new customerror('You do not have permission to perform this action', 403)
            return next(error);
        }
        next();

    }
}
//if we have multiple roles to perform a given actiom
/* exports.restrict=(...role)=>{
    return(req,res,next)=>{
        if(!role.includes(req.user.role))
        {
            const error=new customerror('You do not have permission to perforn this action',403)
            next(error);
        }
        next();  

    }
} */
exports.forgotpassword = asyncErrorHandler(async (req, res, next) => {
    //1.get user based on posted email
    const user = await User.findOne({ email: req.body.email })
    if (!user) {
        const error = new customerror('We could not find the user with given email', 404)
        return next(error);
    }
    //2.Generate a random reset token
    const resettoken = user.createresetpasswordtoken();
    await user.save({ validateBeforeSave: false });
    //3.Send the token back to the user email
    const resetUrl = `${req.protocol}://${req.get('host')}/api/v1/resetPassword/${resettoken}`;
    const message = `We have received a password reset request. Please use the below link to reset your password\n\n${resetUrl}\n\nThis reset password link will be valid only for 10 mins`
    try {
        await sendEmail({
            email: user.email,
            subject: 'Password change request received',
            message: message
        })
        res.status(200).json({
            status: "success",
            message: "password reset link sent to the user email"
        })
    }
    catch (err) {
        user.passwordResetToken = undefined;
        user.passwordResetTokenExpires = undefined;
        await user.save({ validateBeforeSave: false });
        return next(new customerror('There was an error sending password reset email. Please try again later', 500))
    }

})
exports.passwordReset = asyncErrorHandler(async (req, res, next) => {
    //1. if the user exists with the given token and token has not expired
    console.log("TOKEN FROM URL:", req.params.token);
    const token = crypto.createHash('sha256').update(req.params.token).digest('hex')
    console.log("HASHED TOKEN FROM URL:", token);
    const user = await User.findOne({
        passwordResetToken: token,
        passwordResetTokenExpires: {
            $gt: Date.now()
        }
    }

    )
    console.log("USER FOUND:", user);
    if (!user) {
        const error = new customerror('Token is invalid or has expired!', 400);
        return next(error);
    }
    //resetting the user password
    user.password = req.body.password
    user.confirmpassword = req.body.confirmpassword
    user.passwordResetToken = undefined
    user.passwordResetTokenExpires = undefined
    user.passwordchangedat = Date.now();
    console.log(req.body);
    await user.save();
    createSendResponse(user,200,res)
   
});

