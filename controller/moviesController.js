

const customerror = require('../utils/customerror');
const Movie = require('./../models/moviemodel')
// middleware to get top 3 movies by rating

const Apifeatures = require('./../utils/ApiFeatures')
const asyncErrorHandler=require('./../utils/asyncErrorHandler')
exports.getAllMovies =asyncErrorHandler( async (req, res,next) => {
    console.log('Query in getAllMovies:', req.query);

   
        const features = new Apifeatures(Movie.find(), req.query).filter().sort().limitfields().paginate()
        let movies = await features.query
       

        res.status(200).json({
            status: "success",
            length: movies.length,
            data: {
                movies
            }
        })
    
})
exports.getmovie = asyncErrorHandler(async (req, res,next) => {
   
        //const movie=await Movie.find({_id:req.params.id});
        const movie = await Movie.findById(req.params.id);
        if(!movie){
             return next(new customerror('Movie with that id is not found',404))
            
        }
        res.status(200).json({
            status: "success",

            data: {
                movie
            }
        })
   


})

exports.postmovie = asyncErrorHandler(async (req, res,next) => {
    
        const movie = await Movie.create(req.body);
        res.status(201).json({
            status: 'success',
            data: {
                movie
            }
        })
    
   
}
);
exports.patchmovie =asyncErrorHandler( async (req, res,next) => {
    

        const updateMovie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        if(!updateMovie){
             return next(new customerror('Movie with that id is not found',404))
            
        }
        res.status(200).json({
            status: "success",
            data: {
                movie: updateMovie
            }
        })
    

    
    
})
exports.deletemovie = asyncErrorHandler(async (req, res,next) => {
    
        const deletedmovie=await Movie.findByIdAndDelete(req.params.id)
         if(!deletedmovie){
             return next(new customerror('Movie with that id is not found',404))
            
        }
        res.status(204).json({
            status: "success",
            data: null
        })
   

})
exports.getMovieStats=asyncErrorHandler(async(req,res,next)=>{
    
        const stats=await Movie.aggregate([
            {$match:{ratings:{$gte:4.5}}},
            {$group:{_id:'$releaseYear',avgRating:{$avg:'$ratings'},
            avgPrice:{$avg:'$price'},
            minPrice:{$min:'$price'},
            maxPrice:{$max:'$price'},
            priceTotal:{$sum:'$price'},
            movieCount:{$sum:1}
        }},
        {
            $sort:{minPrice:1},
             
        },
        //{$match:{maxPrice:{$gte:500}}}
        ]);
        res.status(200).json({
            status:'success',
            count:stats.length,
            data:{stats}
        });
  
   
})
exports.getMovieByGenre = asyncErrorHandler(async (req, res,next) => {
  
    const genre = req.params.genre;

    const movies = await Movie.aggregate([
      { $unwind: '$genres' },
      {$group:{
        _id:'$genres',
        movieCount:{$sum:1},
        movies:{$push:'$name'},
        
      }},
      {$addFields:{genre:"$_id"}},
      {$project:{_id:0}},
      {$sort:{movieCount:-1}},
      {$match:{genre:genre}}
    ]);

    res.status(200).json({
      status: 'success',
      count: movies.length,
      data: { movies }
    });

  
});