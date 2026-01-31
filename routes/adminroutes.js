// routes/adminRoutes.js

const express = require('express');
const router = express.Router();

// Assume these imports exist and work:
const User = require('../models/user')
const Recipe= require('../models/recipe')
const authenticate = require('../middileware/authenitication'); 
const isAdmin = require('../middileware/isAdmin'); 

// ------------------------------------------
// 1. RECIPE MANAGEMENT
// ------------------------------------------

// ROUTE 1: Get ALL Recipes (for review/moderation)
// Access: POST /api/admin/recipes
router.get('/recipes', authenticate.verify, isAdmin.isAdmin, async (req, res) => {
    try {
        const allRecipes = await Recipe.findAll({
            // Optionally include user details of the creator for context
            include: [{ model: User, attributes: ['id', 'name', 'email'] }]
        });
        console.log('all recipes',allRecipes)
        res.status(200).json({ success: true, data: allRecipes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, msg: 'Failed to retrieve all recipes.' });
    }
});

// ROUTE 2: Delete ANY Recipe
// Access: DELETE /api/admin/recipes/:recipeId
router.delete('/recipes/:recipeId', authenticate.verify, isAdmin.isAdmin, async (req, res) => {
    const recipeId = req.params.recipeId;
    try {
        const result = await Recipe.destroy({
            where: { id: recipeId }
        });

        if (result === 0) {
            return res.status(404).json({ success: false, msg: 'Recipe not found.' });
        }
        
        // Note: You should also handle deleting related files (like images) here if stored locally.
        
        res.status(200).json({ success: true, msg: `Recipe ID ${recipeId} deleted by admin.` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, msg: 'Error deleting recipe.' });
    }
});


// ------------------------------------------
// 2. USER MANAGEMENT
// ------------------------------------------

// ROUTE 3: Delete ANY User Account
// Access: DELETE /api/admin/users/:userId
router.delete('/users/:userId', authenticate.verify, isAdmin.isAdmin, async (req, res) => {
    const userIdToDelete = req.params.userId;
    const adminId = req.user.userid; // The ID of the currently logged-in admin

    // CRITICAL SECURITY CHECK: Prevent an admin from deleting or modifying themselves
    if (userIdToDelete == adminId) { 
        return res.status(403).json({ success: false, msg: 'Admins cannot delete their own account via this route.' });
    }

    try {
        const result = await User.destroy({
            where: { id: userIdToDelete }
        });
        
        if (result === 0) {
            return res.status(404).json({ success: false, msg: 'User not found.' });
        }
        
        // Note: Deleting a user might require cascading deletes for all their recipes and comments.
        // Sequelize can handle this if you configured cascade deletion in your model associations.
        
        res.status(200).json({ success: true, msg: `User ID ${userIdToDelete} account deleted.` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, msg: 'Error deleting user account.' });
    }
});

module.exports=router