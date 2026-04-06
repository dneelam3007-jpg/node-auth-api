const express = require('express');
const moviesController = require('./../controller/moviesController');
const router = express.Router();
const authController=require('./../controller/authController')


router.route('/moviestats').get(moviesController.getMovieStats)
router.route('/moviebygenre/:genre').get(moviesController.getMovieByGenre);
// Normal CRUD routes
router.route('/')
  .get(authController.protect,moviesController.getAllMovies)
  .post(moviesController.postmovie);

router.route('/:id')
  .get(authController.protect,moviesController.getmovie)
  .patch(moviesController.patchmovie)
  .delete(authController.protect,authController.restrict('admin'),moviesController.deletemovie);

module.exports = router;