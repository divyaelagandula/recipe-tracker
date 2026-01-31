'use strict';

const bcrypt = require('bcrypt');
const saltRounds = 10; // Standard number of salt rounds for bcrypt

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // --- UP: Create the Admin User ---
  async up (queryInterface, Sequelize) {
    const defaultPassword = 'adminPassword123'; // CHANGE THIS SECURELY
    
    // 1. Hash the password securely
    const hashedPassword = await bcrypt.hash(defaultPassword, saltRounds);

    // 2. Insert the admin user into the 'Users' table
    await queryInterface.bulkInsert('Users', [
      {
        name: 'admin',
        email: 'admin@recipemanager.com', // Change this email
        password: hashedPassword,
        address: 'App Headquarters',
        gender: 'N/A',
        role: 'Admin', // Matches the role string in your model
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  // --- DOWN: Remove the Admin User ---
  async down (queryInterface, Sequelize) {
    // Reverts the UP command by deleting the admin user based on their email.
    await queryInterface.bulkDelete('Users', {
      email: 'admin@recipemanager.com' // Ensure this matches the email above
    }, {});
  }
};