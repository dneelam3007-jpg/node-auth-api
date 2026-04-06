const CustomError = require('./../utils/customerror');

// 🔵 DEVELOPMENT → show EVERYTHING
const devErrors = (res, error) => {
    console.log("ENV:", process.env.NODE_ENV);

    res.status(error.statusCode).json({
        status: error.status,
        message: error.message,
       // name: error.name,
        stack: error.stack,
        error: error
    });
};

// 🔴 HANDLE KNOWN ERRORS
const castErrorHandler = (err) => {
    const msg = `Invalid value ${err.value} for field ${err.path}`;
    return new CustomError(msg, 400);
};
const duplicateKeyErrorHandler=(err)=>{
    const name=err.keyValue.name;
    const msg=`This name already exisis Please use another name`
    return new CustomError(msg,400)
}
const validationErrorHandler=(err)=>{
    console.log("Validation Error")
    const errors=Object.values(err.errors).map(val=>val.message)
    const errormessages=errors.join('. ');
    const msg=`Invalid input data : ${errormessages}`
    return new CustomError(msg,400)
}
const handleexpirejwt=(err)=>{
    return new CustomError('JWT has expired Please login again!',401)
}
const handlejwterror=(err)=>{
    return new CustomError('Invalid token Please login again!',401)
}
// 🔴 PRODUCTION → show SAFE info only
const prodError = (res, error) => {
    if (error.isOperational) {
        res.status(error.statusCode).json({
            status: error.status,
            message: error.message
        });
    } else {
        res.status(500).json({
            status: 'error',
            message: 'Something went wrong! Please try again later!'
        });
    }
};

// 🌍 GLOBAL ERROR HANDLER
module.exports = (error, req, res, next) => {

    // Default values
    error.statusCode = error.statusCode || 500;
    error.status = error.status || 'error';

    // 🔵 DEVELOPMENT MODE
    if (process.env.NODE_ENV === 'development') {
        devErrors(res, error);
    } 
    
    // 🔴 PRODUCTION MODE (or fallback)
    else {
        let err = error;

        console.log("Production environment");

        // Convert known errors → operational errors
        if (err.name === 'CastError') {
            err = castErrorHandler(err);
        }
        if(err.code===11000){
            err=duplicateKeyErrorHandler(err)
        }
        if(err.name === 'ValidationError'){
            err=validationErrorHandler(err)
        }
        if(err.name==='TokenExpiredError')
        {
            err=handleexpirejwt(err)
        }
        if(err.name==='JsonWebTokenError')
        {
            err=handlejwterror(err)
        }


        prodError(res, err);
    }
};