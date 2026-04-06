const mongoose=require('mongoose');
const dotenv=require('dotenv');
const fs=require('fs');
const Movie=require('./models/moviemodel')
dotenv.config({path:'./config.env'});
mongoose.connect(process.env.CONN_STR,
   

).then((conn)=>{
    console.log("DB connection successful")
}).catch((error)=>{
    console.log('Some error has occured')
});
const movies=JSON.parse(fs.readFileSync('./movies.json','utf-8'));

const deleteMovies=async ()=>{try{
    await Movie.deleteMany();
    console.log("Data deleted successfully")

}catch(err){
console.log(err.message)
}
}


const importMovies=async ()=>{try{
    await Movie.create(movies);
    console.log("Data imported successfully")

}catch(err){
console.log(err.message)
}
}
if(process.argv[2]==='--import'){
    importMovies();
}
if(process.argv[2]==='--delete'){
    deleteMovies();
}