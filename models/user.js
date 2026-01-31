// models/User.js (CORRECTED STRUCTURE)



// NOTE: You should remove the original require statements at the top
// since the necessary objects (db and DataTypes) are passed into the function.
const { Sequelize, DataTypes } = require('sequelize');
const db=require('../utils/dbconnection')

const User = db.define('User', {
 
  id: { 
            type: DataTypes.INTEGER, 
            primaryKey: true, 
            autoIncrement: true 
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        address: {
            type: DataTypes.STRING,
            allowNull: true
        },
        gender: {
            type: DataTypes.STRING,
            allowNull: true
        },
        role: {
            type: DataTypes.STRING,
            allowNull: true
        }
    }, {
        timestamps: true // Adds createdAt and updatedAt fields
    });


module.exports = User;