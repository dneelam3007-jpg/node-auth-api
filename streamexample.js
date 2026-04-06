const http = require("http");
const fs = require("fs");
const server=http.createServer();
server.listen(8005, () => {
    console.log("Server running at http://localhost:8005");
});
/* server.on('request',(req,res)=>{
let rs=fs.createReadStream('./largefile.txt');
rs.on('data',(chunk)=>{
    res.write(chunk);
    res.end();
})
rs.on('end',()=>{
    res.end();
})
rs.on('error',(error)=>{
    res.end(error.message);
}) */
//})
server.on('request',(req,res)=>{
    let rs=fs.createReadStream('./largefile.txt');
        rs.pipe(res);
    
})

