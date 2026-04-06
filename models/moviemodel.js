
const mongoose = require('mongoose');
const fs = require('fs');
const { kMaxLength } = require('buffer');
//mongoose.connect(process.env.CONN_STR);

const movieschema = new mongoose.Schema({
  name: { type: String, required: [true, "Name is required field"],maxlength:[100,"Movie name must not have more than 100 characters"],minlength:[4,"Movie name must not have less than 4 characters"], unique: true, trim: true },
  description: { type: String, required: [true, "Description is required field"], trim: true },
  duration: { type: Number, required: [true, "Duration is required field"] },
  ratings: { type: Number, validate:{validator:function(value){
   return value>=1&&value<=10
  },
    message:"Ratings should be above 1 and below 10" }},
  totalRating: { type: Number },
  releaseYear: {
    type: Number,
    required: [true, "Release Year is required field"],
  },
  releaseDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now()
  },
  genres: {
    type: [String],
    required: [true, "Genres is required field"],
   // enum:{values:["Action","Adventure","Sci-fi","Thriller","Crime","Drama","Comedy","Romance","Biography"],message:"This genre does not exist"}
  },
  directors: {
    type: [String],
    required: [true, "Directors is required field"]
  },
  coverImage: {
    type: String,
    required: [true, "Cover Image is required field"]

  },
  actors: {
    type: [String],
    required: [true, "actors is required field"]
  },
  price: {
    type: Number,
    required: [true, "Price is required field"]
  },
  createdBy: String
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});
movieschema.virtual('durationInHours').get(function () {
  return this.duration / 60;
})
//document middleware in mongoose
//.save or .create methods are called
movieschema.pre('save', async function () {
  this.createdBy = 'Neelam'
});
movieschema.post('save', async function (doc) {
  const content = `A new movie document with name ${doc.name} has been created by ${doc.createdBy}`
  fs.writeFileSync('./log.txt', content, { flag: 'a' }, (err) => {
    console.log(err.message)
  })

}
);
movieschema.pre(/^find/,function(){
  this.find({releaseDate:{$lte:Date.now()}})
  this.startTime=Date.now()
 // next();
})
movieschema.post(/^find/,function(docs){
  this.find({releaseDate:{$lte:Date.now()}})
  this.endTime=Date.now()
  const content=`Query took ${this.endTime-this.startTime} milliseconds`
  fs.writeFileSync('./log.txt', content, { flag: 'a' }, (err) => {
    console.log(err.message)
  })
 // next();
})
movieschema.pre('aggregate',function(){
  console.log(this.pipeline().unshift({$match:{releaseDate:{$lte:new Date()}}}));
})

const Movie = mongoose.model('Movie', movieschema);
module.exports = Movie