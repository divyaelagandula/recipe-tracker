const express=require('express')
const recipecontroller=require('../controllers/recipecontroller')
const upload=require('../middileware/multer')
const middileware=require('../middileware/authenitication')
const router=express.Router()
router.post('/addrecipe',middileware.verify,upload.single('image'),recipecontroller.addrecipe)
router.get('/getrecipes',middileware.verify,recipecontroller.getrecipes)
router.delete('/deleterecipe/:id',middileware.verify,recipecontroller.deleterecipe)
router.get('/getrecipe/:id',middileware.verify,recipecontroller.getrecipe)
// router.put('/updatefavrecipe/:id',middileware.verify,recipecontroller.updatefavrecipe)
router.get('/getfavrecipes',middileware.verify,recipecontroller.getfavrecipes)
router.get('/feed',middileware.verify, recipecontroller.getFollowingFeed);
// router.get('/getallrecipes',recipecontroller.getallrecipes)
module.exports=router