const usermodel=require('../models/user')
const followmodel=require('../models/follow')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const recipemodel=require('../models/recipe')
const signup=async (req,res)=>{
    try{
        const {name,email,password,confirmpasswd}=req.body
        if(password!==confirmpasswd){
            res.status(409).json({suceses:false,msg:"password doesn't match"})
        }
        const hashedpasswd=await bcrypt.hash(password,10)
        const result=await usermodel.create({name,email,password:hashedpasswd,role: 'user'})
        res.status(201).json({suceses:true,msg:'data added to db suceesfullyy'})
    }
    catch(err){
        console.log(err)
        res.status(500).json({suceses:false,error:err});
        }

    
}
function generatetoken(id){
    return jwt.sign({userid:id},'kavyadivya')
}
const login=async (req,res)=>{
    try{
        const {email,password}=req.body
        const user=await usermodel.findOne({where:{email:email}})
        if(!user){
            res.status(404).json({suceses:false,msg:'user not found'})
        }
        const result=await bcrypt.compare(password,user.password)
        console.log('@@@@@@@',result)//true or false
        if(result){
            res.status(200).json({suceses:true,msg:'user logged succesfuly',token:generatetoken(user.id),role:user.role})
        }
        else{
            res.status(400).json({suceses:false,msg:'invalid password'})
        }

    }
    catch(err){
        console.log(err)
        res.status(500).json({suceses:false,error:err})

    }
}
const getuserinformation=async (req,res)=>{
    try{
        const userid=req.user.id
        const user=await usermodel.findOne({where:{id:userid}})
        if(!user){
            res.status(404).json({suceses:false,msg:'user not found'})
        }
        res.status(200).json({suceses:true,data:user})

    }catch(err){
        console.log(err)
        res.status(500).json({suceses:false,error:err})

    }
}
const addinformation=async (req,res)=>{
    try{
        const userid=req.user.id
        const {name,email,address,gender}=req.body
        const [count]=await usermodel.update({name,email,address,gender},{where:{id:userid}})
        console.log('sss@@@@',count)//1 or 0
        res.status(200).json({suceses:true,msg:'data updated succesfully'})

    }catch(err){
        console.log(err)
res.status(500).json({suceses:false,error:err})
    }
}
const getusers=async (req,res)=>{
 try{
    const data=await usermodel.findAll()
    res.status(200).json({data:data,currentUserid:req.user.id})
    }
    catch(err){
        console.log(err)
res.status(500).json({suceses:false,error:err})
    }

}


const getuserdetails = async (req, res) => {
    const targetUserId = req.params.id;
    const currentUserId = req.user.id; // Extracted from token by middleware

    try {
        // 1. Fetch the target user's details and their recipes
      const user = await usermodel.findOne({ // Assuming you renamed the imported model to 'user'
            where: { id: targetUserId },
            include: [{
                model: recipemodel, 
                as: 'AuthoredRecipes', // <--- TELL SEQUELIZE WHICH RELATIONSHIP TO USE
                // Optional: You can include data from the join table here:
            }],
        });

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        
        // 2. Determine Follow Status (Only if a user is logged in)
        let isFollowedByCurrentUser = false;
        
        if (currentUserId && currentUserId != targetUserId) {
            const followRecord = await followmodel.findOne({
                where: {
                    followerId: currentUserId,
                    followingId: targetUserId
                }
            });
            isFollowedByCurrentUser = !!followRecord; // True if record exists
        }

        // 3. Combine results and return
        const responseData = {
            ...user.toJSON(),
            isFollowedByCurrentUser
        };

        res.status(200).json({ data: responseData ,currentUserId:req.user.id});

    } catch (error) {
        console.error("Error fetching user details:", error);
        res.status(500).json({ message: "Server error." });
    }
};
// controllers/userController.js (continued)

const toggleFollow = async (req, res) => {
    // 1. Ensure the user is logged in (req.userId must be present)
    if (!req.user.id) {
        return res.status(401).json({ message: "Authentication required to follow." });
    }

    const followerId = req.user.id; // The current logged-in user
    const followingId = req.params.id; // The user being followed

    if (followerId == followingId) {
        return res.status(400).json({ message: "Cannot follow yourself." });
    }

    try {
        // 2. Check if the relationship already exists
        const followRecord = await followmodel.findOne({
            where: { followerId, followingId }
        });

        let isFollowing;

        if (followRecord) {
            // 3. Relationship exists: UNFOLLOW (Destroy the record)
            await followRecord.destroy();
            isFollowing = false;
        } else {
            // 4. Relationship does not exist: FOLLOW (Create a new record)
            await followmodel.create({ followerId, followingId });
            isFollowing = true;
        }

        res.status(200).json({ isFollowing });

    } catch (error) {
        console.error("Error toggling follow status:", error);
        res.status(500).json({ message: "Failed to update follow status." });
    }
};
      

module.exports={
    signup,
    login,
    getuserinformation,
    addinformation,
    getusers,
    getuserdetails,
    toggleFollow
  
}