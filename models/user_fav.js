const { Sequelize, DataTypes } = require('sequelize');
const db=require('../utils/dbconnection')

const usersfav = db.define('usersfav', {
  // Primary Key (usually auto-generated)
   id: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  }

 
  
}, {
  // Other model options
  timestamps: true // Adds createdAt and updatedAt fields
});

module.exports = usersfav;