const fs = require("fs");
console.log('Program has startted');
fs.readFile('./largefile.txt',()=>{
    console.log("file read complete")
    setTimeout(() => {
        console.log('Timer callback executed')
    }, 0);
    setImmediate(()=>{
        console.log('SetImmediate callback executed')
    })
    process.nextTick(()=>{
        console.log('Process nexttick callback executed');
    })
})
console.log('Program has completed')
