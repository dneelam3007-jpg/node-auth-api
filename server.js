require('dns').setDefaultResultOrder('ipv4first');

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = require('./expressexample');
const port=process.env.PORT||8007
const server=app.listen(port,()=>{
    console.log("server started")
})

dotenv.config({ path: './config.env' });
process.on('unhandledRejection',(err)=>{
console.log(err.name, err.message);
console.log('Unhandled rejection occured. Shutting down!')
server.close(()=>{
process.exit(0);
})

})

process.on('uncaughtException',(err)=>{
console.log(err.name, err.message);
console.log('Uncaught Exception occured. Shutting down!')
server.close(()=>{
process.exit(0);
})

})



mongoose.connect(process.env.CONN_STR);




