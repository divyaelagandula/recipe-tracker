const express=require('express')
const usercontroller=require('../controllers/userscontrollers')
const middileware=require('../middileware/authenitication')
const router=express.Router()
router.post('/signup',usercontroller.signup)
router.post('/login',usercontroller.login)
router.get('/getuserinformation',middileware.verify,usercontroller.getuserinformation)
router.put('/addinformation',middileware.verify,usercontroller.addinformation)
router.get('/getusers',middileware.verify,usercontroller.getusers)
router.get('/getuserdetails/:id',middileware.verify,usercontroller.getuserdetails)
router.post('/togglefollow/:id',middileware.verify,usercontroller.toggleFollow)

module.exports=router