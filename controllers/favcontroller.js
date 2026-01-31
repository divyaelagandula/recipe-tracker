const favModel=require('../models/user_fav')
const addtofav=async (req,res)=>{
    try{
    
        const result=favModel.create(req.body)
        res.status(200).json({msg:'in fav updated sucesully'})
    }catch(err){
        console.log(err)
        res.status(500).json({error:err})
    }
}
const is_fav=async (req,res)=>{
    try{
        const userid=req.query.userid
        const recipeid=req.query.recipeid
        const result=await favModel.findOne({where:{userId:userid,recipeId:recipeid}})
        if(result){
              return res.status(200).json({msg:'recipe alredy favrioted',is_favrioted:true})
        }
     return res.status(200).json({msg:'recipe alredy favrioted',is_favrioted:false})

    }
    catch(err){
 console.log(err)
        res.status(500).json({error:err})
    }
}
const removefav=async (req,res)=>{
    try{
       const { userId, recipeId } = req.body; 
        
        // --- Security Check (Optional but highly recommended) ---
        // If you are using JWT authentication, replace `userId` with the authenticated user's ID:
        // const actualUserId = req.user.id; 
        // if (actualUserId !== userId) { return res.status(403).json({ error: "Unauthorized action." }); }


        // --- 2. Find and Delete the Entry ---
        // Find the specific record in the junction table where both IDs match.
        const deleteCount = await favModel.destroy({
            where: {
                userId: userId,
                recipeId: recipeId
            }
        });

        // --- 3. Respond to the client ---
        if (deleteCount > 0) {
            // deleteCount is the number of rows affected (should be 1)
            return res.status(200).json({ 
                message: 'Recipe successfully removed from favorites.',
                deleted: deleteCount 
            });
        } else {
            // The record didn't exist (maybe already deleted or incorrect ID)
            return res.status(404).json({ 
                error: 'Favorite entry not found for this user and recipe.' 
            });
        }
    }
    catch(err){
        console.log(err)
        res.status(500).json({error:err})
    }
}
module.exports={
    addtofav,
    is_fav,
    removefav
}