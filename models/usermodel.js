const mongoose=require('mongoose');
const validator=require('validator');
const bcrypt=require('bcryptjs')
const crypto=require('crypto')
//name,email,password,confirmpassword,photo
const userSchema=new mongoose.Schema({
name:{
    type:String,
    required:[true,"Please enter your name"]
},

email:{
type:String,
    required:[true,"Please enter your email"],
   
    lowercase:true,
    validate:[validator.isEmail,'Please enter a valid email']
},
photo:String,
role:{
    type:String,
    enum:['user','admin'],
    default:'user'
},
password:{
    type:String,
    required:[true,'Please enter a password'],
    minlength:8,
    select:false
},
confirmpassword: {
    type: String,
    required: [true, 'Please confirm your password'],
    validate: {
        validator: function (val) {
            return val === this.password;
        },
        message: 'Password and confirm password does not match'
    }
},
active:{
    type:Boolean,
    default:true,
    select:false

},
passwordchangedat:Date,
passwordResetToken:String,
passwordResetTokenExpires:Date
})
userSchema.pre('save',async function(){
   if(!this.isModified('password')) 
    return;
   //hashing
   this.password=await bcrypt.hash(this.password,12)
   this.confirmpassword=undefined;
   

})
userSchema.pre(/^find/,function(){
    //this keyword in the function will 
    this.find({active:true})
   // next();
})
userSchema.methods.comparepasswordindb=async function(pswd,pswddb){
    return await bcrypt.compare(pswd,pswddb)
}
userSchema.methods.isPasswordChanged=async function (JWTTimestamp){
if(this.passwordchangedat)
{
const pswdChangedTimeStamp=parseInt(this.passwordchangedat.getTime()/1000,10);
console.log("Timestamp",pswdChangedTimeStamp,JWTTimestamp)
return JWTTimestamp<pswdChangedTimeStamp;
}
return false;
}
//craeting a instance method
userSchema.methods.createresetpasswordtoken=function(){
    //create a random string token
    const resetToken=crypto.randomBytes(32).toString('hex');
    this.passwordResetToken=crypto.createHash('sha256').update(resetToken).digest('hex');
    this.passwordResetTokenExpires=Date.now()+10*60*1000;
    console.log(resetToken,this.passwordResetToken)
    return resetToken;
}
const User=mongoose.model('User',userSchema)
module.exports=User;