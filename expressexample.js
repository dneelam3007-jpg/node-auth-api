const express = require('express');
const helmet=require('helmet')
const sanitize=require('express-mongo-sanitize')
const xss=require('xss-clean')
const fs = require('fs');
const ratelimit=require('express-rate-limit')

const hpp=require('hpp')
const morgan=require('morgan');
const moviesRouter=require('./routes/moviesroute')
const authRouter=require('./routes/authRouter')
const customerror=require('./utils/customerror')
const globalerrorhandler=require('./controller/errorController')
const userRoute=require('./routes/userRoute')
let app = express();
app.use(helmet());
let limiter=ratelimit({max:3,windowMs:60*60*1000,message:'we have received too many requests from this IP. Please try after one hour'})
app.set('query parser', 'extended');
const logger=function(req,res,next){
    console.log('Custom middleware called');
    next();
}

app.use('/api',limiter)
app.use(express.json({limit:'10kb'}))//middleware
app.use(hpp({whitelist:['duration']}))
app.use((req, res, next) => {
  const sanitizeObj = (obj) => {
    if (!obj) return;

    Object.keys(obj).forEach((key) => {
      if (key.startsWith('$') || key.includes('.')) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        sanitizeObj(obj[key]);
      }
    });
  };

  sanitizeObj(req.body);
  sanitizeObj(req.query);
  sanitizeObj(req.params);

  next();
});
const sanitizeInput = (req, res, next) => {
  const clean = (obj) => {
    if (!obj) return;

    Object.keys(obj).forEach((key) => {
      if (typeof obj[key] === 'string') {
        // Remove all HTML tags
        obj[key] = obj[key].replace(/<[^>]*>?/gm, '');
      } else if (typeof obj[key] === 'object') {
        clean(obj[key]); // handle nested objects
      }
    });
  };

  clean(req.body);
  clean(req.query);
  clean(req.params);

  next();
};

app.use(sanitizeInput);

//app.use(sanitize())
//app.use(xss())
if(process.env.NODE_ENV==='development'){
app.use(morgan('dev'));
}
app.use(express.static('./public'))
app.use(logger);
app.use((req,res,next)=>{
    res.requestedat= new Date().toISOString();
    next();

}
)
app.use('/api/v1/movies/',moviesRouter);
app.use('/api/v1/auth/',authRouter);
app.use('/api/v1/user/',userRoute);
app.use((req, res,next) => {
   /* res.status(404).json({
        status:'fail',
        message:`Can't find ${req.originalUrl} on the server`
    }); */
    //const err=new Error(`Can't find ${req.originalUrl} on the server`);
    //err.status='fail',
    //err.statusCode=404;
    const err=new customerror(`Can't find ${req.originalUrl} on the server`,404)
    next(err);
});
//Global Handle Middleware
app.use(globalerrorhandler)

module.exports=app;

