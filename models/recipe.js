const { Sequelize, DataTypes } = require('sequelize');
const db = require('../utils/dbconnection')

const Recipe = db.define('Recipe', {
  // Primary Key (usually auto-generated)
  // Primary Key (usually auto-generated)
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },

  imageUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  recipeTitle: {
    type: DataTypes.STRING,
    allowNull: false
  },
  difficulty: {
    type: DataTypes.STRING,
    allowNull: true
  },
  category: {
    type: DataTypes.STRING,
    allowNull: true
  },
  prepTimeMinutes: {
    type: DataTypes.INTEGER,
    allowNull: true
  },

  servings: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  ingredients: {
    type: DataTypes.JSON,
    allowNull: false
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: false
  }


}, {
  // Other model options
  timestamps: true // Adds createdAt and updatedAt fields
});

module.exports = Recipe;