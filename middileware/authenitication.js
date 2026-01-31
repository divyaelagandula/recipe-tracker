const jwt=require('jsonwebtoken')
const user=require('../models/user')
const verify=async (req,res,next)=>{
    try{
        const token=req.headers.authorization;
        console.log("Token:", token);
        if(!token){
            return res.status(401).json({message:'No token provided'});
        }
        const decoded=jwt.verify(token,"kavyadivya");
        const user1=await user.findByPk(decoded.userid)
        console.log('current user @@@*********',user1)
        req.user=user1;
        if(!req.user){
            return res.status(401).json({message:'user not found'});
        }
        next();     
    }
    catch(err){
        console.log(err);
        res.status(500).json({message:'Authentication failed',error:err.message});
    }


}
module.exports={
    verify
}