const recipeModel=require('../models/recipe')
const userModel=require('../models/user')
const followmodel=require('../models/follow')
const index=require('../models/associations')
const AWS=require('aws-sdk')
const dotenv=require('dotenv')
const { where, Model } = require('sequelize')
dotenv.config()
const s3=new AWS.S3({
    accessKeyId:process.env.AWS_ACCESS_KEY,
    secretAccessKey:process.env.AWS_SECRET_KEY,
    region:process.env.AWS_REGION
})
const addrecipe=async (req,res)=>{
    try{
        if(req.file){
                 console.log("File uploaded:", req.file);
            const params={
                Bucket:process.env.AWS_BUCKET_NAME,
                Key:`images/${Date.now()}_${req.file.originalname}`,
                Body:req.file.buffer,
                ContentType:req.file.mimetype,
                ACL:'public-read'
            }
            const uploadresult=await s3.upload(params).promise()
            req.body.imageUrl=uploadresult.Location
           
            console.log("Resume URL:", req.body.resumeurl);
        }
        console.log(req.body)
        // {  recipeTitle: 'panner tikka',  instructions: 'aa dd',  prepTimeMinutes: '20',servings: '5',category: 'Main Dish',difficulty: 'Easy',id: '',ingredients: '["50 grams dhal","aaaa"]'}
        const listofingredients=JSON.parse(req.body.ingredients)
       
        delete req.body.ingredients
        req.body.UserId=req.user.id
        req.body.ingredients=listofingredients
        if(req.body.id){
            const update_recipe_id=Number(req.body.id)
            delete req.body.id
            const data=await recipeModel.update(req.body,{where:{id:update_recipe_id}})
             return res.status(200).json({sucses:true,msg:'data updated succesfully'})
        }
         delete req.body.id
        const result=await recipeModel.create(req.body)
        res.status(200).json({sucses:true,msg:'data added succesfully'})
    }catch(err){
        console.log(err)
        res.status(500).json({error:err})
    }
}
const getrecipes=async (req,res)=>{
    try{
        const result=await recipeModel.findAll({where:{UserId:req.user.id}})
        res.status(200).json({sucses:true,data:result})
    }catch(err){
        console.log(err)
        res.status(500).json({error:err})
    }
}
const deleterecipe=async (req,res)=>{
    try{
        const id=req.params.id
        const count=await recipeModel.destroy({where:{id:id,UserId:req.user.id}})
        res.status(200).json({sucses:true,msg:'recipe deleted sucesfully'})

    }catch(err){
        console.log(err)
        res.status(500).json({error:err})

    }
}
const getrecipe=async (req,res)=>{
    try{
        const id=req.params.id
        const result=await recipeModel.findByPk(id)
        res.status(200).json({sucses:true,data:result,currentuserid:req.user.id})

    }catch(err){
        console.log(err)
         res.status(500).json({error:err})

    }
}
// const updatefavrecipe=async (req,res)=>{
//     try{
//         const id=req.params.id
//         const c=await recipeModel.update(req.body,{where:{id:id}})
//         res.status(200).json({sucses:true,msg:'recipe added to fav sucesfully'})
        

//     }
//     catch(err){
//          console.log(err)
//          res.status(500).json({error:err})
//     }
// }
const getfavrecipes=async (req,res)=>{
    try{
const result=await userModel.findOne({where:{id:req.user.id},include:[
   {
    model:recipeModel,
    as:'FavoriteRecipes',


   } 
]})
console.log('fav @@@@@@@@@@@@@@@@@',result)
        res.status(200).json({sucses:true,data:result})
    }
    catch(err){
   console.log(err)
         res.status(500).json({error:err})
    }
}

const { Op } = require('sequelize'); // If you need complex queries later, but not strictly needed here

const getFollowingFeed = async (req, res) => {
    // The currentUserId is extracted from the JWT token by the authMiddleware
    const currentUserId = req.user.id; 

    // 1. Authentication Check
    if (!currentUserId) {
        // If the user is not logged in, they cannot view a personalized feed
        return res.status(401).json({ 
            message: "Authentication required to view your personalized feed." 
        });
    }

    try {
        // 2. Execute the complex query to retrieve recipes
        const user = await userModel.findByPk(currentUserId, {
            // We only need the relationships, so we can exclude the User's own attributes
            attributes: [], 
            
            // Include the users that the current user is FOLLOWING
            include: [{
                model: userModel,
                as: 'Following', 
                attributes: ['id', 'name'], // Select id and name of the followed users
                through: { attributes: [] }, // Exclude columns from the Follows junction table
                required: true, // IMPORTANT: Makes this an INNER JOIN, ensuring only followed users are included
                
                // Nested Include: Get the recipes authored by the FOLLOWED users
                include: [{
                    model: recipeModel,
                    as: 'AuthoredRecipes', // Alias used in the User model for its recipes
                    attributes: ['id', 'recipeTitle', 'difficulty','ingredients', 'category', 'imageUrl', 'prepTimeMinutes','createdAt'],
                }]
            }],
        });
console.log('following recipes@@@@@@@@@@@@@@@2',user)
        // 3. Handle Empty Results
        if (!user || !user.Following.length) {
             // Return an empty array if no followed users or no recipes from them
             return res.status(200).json({ data: [] });
        }
        
        // 4. Flatten and Format the Data
        let recipes = [];
        
        user.Following.forEach(followedUser => {
            followedUser.AuthoredRecipes.forEach(recipe => {
                // Combine recipe data with the author's name for easy frontend consumption
                recipes.push({
                    ...recipe.toJSON(), // Convert Sequelize model instance to plain object
                    authorName: followedUser.name, 
                    authorId: followedUser.id
                });
            });
        });

        // 5. Sort the Recipes (Newest first, standard for a feed)
        recipes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        // 6. Return the formatted feed
        res.status(200).json({ data: recipes,user:user });

    } catch (error) {
        console.error("Error fetching following feed:", error);
        res.status(500).json({ message: "Server error during feed retrieval." });
    }
};
// const getallrecipes=async (req,res)=>{
//     try{
//         const result = await recipeModel.findAll({
//             // 💡 The key change is adding the 'include' option:
//             include: [{
//                 model: userModel, // The model you want to include
//                   // The alias defined in your association (recommended)
//                 // Optionally, you can specify which user fields to return:
//                 attributes: ['name'] 
//             }],
        
//         });
//         console.log(result)
//         console.log(result[0]['User.name'])
//                 res.status(200).json({sucses:true,data:result})


//     }catch(err){
//         console.log(err)
//         res.status(500).json({error:err})
//     }
// }
module.exports={
    addrecipe,
    getrecipes,
    deleterecipe,
    getrecipe,
    getfavrecipes,
    getFollowingFeed

}