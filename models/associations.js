// Assuming this code is inside a central association file or an associate function

const User = require('./user');
const Recipe = require('./recipe');
const Follow = require('./follow');
const Favorite = require('./user_fav');

// --- 1. One-to-Many: User <--> Recipe (Authored Recipes) ---

// User is the author (Has many Recipes)
User.hasMany(Recipe, {
    foreignKey: 'UserId',
    as: 'AuthoredRecipes'
});
// Recipe belongs to the User (Has one Author)
Recipe.belongsTo(User, {
    foreignKey: 'UserId' // Explicitly define the FK for symmetry
});

// --- 2. Many-to-Many: User <--> Recipe (Favorites) ---

// User favorites many Recipes
User.belongsToMany(Recipe, {
    through: Favorite,
    foreignKey: 'userId', // FK in the Favorite table pointing to User
    as: 'FavoriteRecipes'
});
// Recipe is favorited by many Users
Recipe.belongsToMany(User, {
    through: Favorite,
    foreignKey: 'recipeId', // FK in the Favorite table pointing to Recipe
    as: 'UsersWhoFavorited' // Added explicit alias for clarity
});

// --- 3. Many-to-Many: User <--> User (Follows) - SELF-REFERENCE ---

// One User can be FOLLOWED by Many (They are the 'following' ID)
User.belongsToMany(User, {
    through: Follow, // Use the Follow junction table
    foreignKey: 'followingId', // This user is the person BEING followed
    as: 'Followers' // Alias to access: user.getFollowers()
});

// One User can FOLLOW Many (They are the 'follower' ID)
User.belongsToMany(User, {
    through: Follow, // Use the Follow junction table
    foreignKey: 'followerId', // This user is the person DOING the following
    as: 'Following' // Alias to access: user.getFollowing()
});



module.exports = {
    User,
    Recipe,
    Follow,
    Favorite
};