const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const updateUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rapture_events');
    console.log('Connected to MongoDB');

    // Find all users without user_type field
    const usersWithoutType = await User.find({ user_type: { $exists: false } });
    console.log(`Found ${usersWithoutType.length} users without user_type field`);

    // Update each user to add user_type field
    for (const user of usersWithoutType) {
      await User.findByIdAndUpdate(user._id, { 
        user_type: 'customer' // Default to customer
      });
      console.log(`Updated user: ${user.email} - Added user_type: customer`);
    }

    // Also check for users with unhashed passwords
    const usersWithPlainPasswords = await User.find({ 
      password_hash: { $not: { $regex: /^\$2[aby]\$/ } } // Not bcrypt format
    });
    console.log(`Found ${usersWithPlainPasswords.length} users with unhashed passwords`);

    // Update passwords to be hashed
    for (const user of usersWithPlainPasswords) {
      const bcrypt = require('bcryptjs');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(user.password_hash, salt);
      
      await User.findByIdAndUpdate(user._id, { 
        password_hash: hashedPassword
      });
      console.log(`Updated password for user: ${user.email}`);
    }

    console.log('User update completed successfully!');
    
    // Show updated users
    const allUsers = await User.find().select('-password_hash');
    console.log('\nUpdated users:');
    allUsers.forEach(user => {
      console.log(`- ${user.email} (${user.user_type})`);
    });

  } catch (error) {
    console.error('Error updating users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

updateUsers();
