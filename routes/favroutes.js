const express=require('express')
const favcontroller=require('../controllers/favcontroller')
const middileware=require('../middileware/authenitication')
const router=express.Router()
router.post('/addtofav',middileware.verify,favcontroller.addtofav)
router.get('/is_fav',middileware.verify,favcontroller.is_fav)
router.delete('/removefav',middileware.verify,favcontroller.removefav)
module.exports=router