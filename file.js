const http = require("http");
const fs = require("fs");
const url=require('url');
const replacehtml=require('./app.js');
const events=require('events');
const user=require('./user.js');

const html = fs.readFileSync("index.html", "utf-8");
let products=JSON.parse(fs.readFileSync('./products.json','utf-8'));
let productlisthtml=fs.readFileSync('./productlist.html','utf-8')

/* const server = http.createServer((req, res) => {
    let {query,pathname}=url.parse(req.url,true);
    if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
    
}
console.log(pathname);
    //let path = req.url.toLowerCase();
    //console.log(x);

    if (pathname === "/" || pathname === "/home") {
        res.writeHead(200, { "Content-Type": "text/html" ,'my-header':'hello world'});
        res.end(html.replace("{{%content%}}", 'You are in Home Page'));
    } 
    else if (pathname === "/about") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(html.replace("{{%content%}}", "You are in About Page"));
    } 
    else if (pathname === "/contact") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(html.replace("{{%content%}}", "You are in Contact Page"));
    } 
    else if (pathname === "/products") {
        if(!query.id){
            let producthtmlArray=products.map((prod)=>{
                return replacehtml(productlisthtml,prod)
            })
        let productresponsehtml=html.replace("{{%content%}}",producthtmlArray.join(''));
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(productresponsehtml);
        }
        else{
           let prod = products.find(p => p.id == query.id);
            let productresponsehtml=replacehtml(productlisthtml,prod);
            res.end(html.replace("{{%content%}}",productresponsehtml));
            console.log(query.id);
        }
        
    } 
    else {
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end(html.replace("{{%content%}}", "Error 404: Page not found"));
    }
}); */
const server=http.createServer();
server.on('request',(req,res)=>{
    let {query,pathname}=url.parse(req.url,true);
    if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
    
}
console.log(pathname);
    //let path = req.url.toLowerCase();
    //console.log(x);

    if (pathname === "/" || pathname === "/home") {
        res.writeHead(200, { "Content-Type": "text/html" ,'my-header':'hello world'});
        res.end(html.replace("{{%content%}}", 'You are in Home Page'));
    } 
    else if (pathname === "/about") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(html.replace("{{%content%}}", "You are in About Page"));
    } 
    else if (pathname === "/contact") {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(html.replace("{{%content%}}", "You are in Contact Page"));
    } 
    else if (pathname === "/products") {
        if(!query.id){
            let producthtmlArray=products.map((prod)=>{
                return replacehtml(productlisthtml,prod)
            })
        let productresponsehtml=html.replace("{{%content%}}",producthtmlArray.join(''));
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(productresponsehtml);
        }
        else{
           let prod = products.find(p => p.id == query.id);
            let productresponsehtml=replacehtml(productlisthtml,prod);
            res.end(html.replace("{{%content%}}",productresponsehtml));
            console.log(query.id);
        }
        
    } 
    else {
        res.writeHead(404, { "Content-Type": "text/html" });
        res.end(html.replace("{{%content%}}", "Error 404: Page not found"));
    }});
server.listen(8004, () => {
    console.log("Server running at http://localhost:8004");
});
let myemitter=new user();
myemitter.on('usercreated',(id,name)=>{
    console.log(`A new user ${name} with ${id} is created`)
})
myemitter.on('usercreated',(id,name)=>{
    console.log(`A new user ${name} with ${id} is added to database`)
})
myemitter.emit('usercreated',101,"Neelam")
