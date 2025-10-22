const mongoose = require('mongoose');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
require('dotenv').config();

const testVendorRegistration = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rapture_events');
    console.log('Connected to MongoDB');

    // Test data
    const testData = {
      full_name: 'mahin',
      email: 'mahin@gmail.com',
      password_hash: 'password123',
      phone_number: '9996865665',
      user_type: 'vendor'
    };

    console.log('Testing vendor registration with data:', testData);

    // Check if user already exists
    const existingUser = await User.findOne({ email: testData.email });
    if (existingUser) {
      console.log('User already exists, deleting...');
      await User.findByIdAndDelete(existingUser._id);
    }

    // Create user
    console.log('Creating user...');
    const user = new User({
      full_name: testData.full_name,
      email: testData.email,
      password_hash: testData.password_hash,
      phone_number: testData.phone_number,
      user_type: testData.user_type
    });

    await user.save();
    console.log('✅ User created successfully:', user._id);

    // Create vendor profile
    console.log('Creating vendor profile...');
    const vendor = new Vendor({
      user_id: user._id,
      vendor_name: testData.full_name,
      contact_email: testData.email,
      phone_number: testData.phone_number,
      description: `Professional vendor services by ${testData.full_name}`
    });

    await vendor.save();
    console.log('✅ Vendor profile created successfully:', vendor._id);

    console.log('\n🎉 Vendor registration test completed successfully!');
    
    // Show created records
    console.log('\n📋 Created records:');
    console.log('User:', {
      _id: user._id,
      full_name: user.full_name,
      email: user.email,
      user_type: user.user_type
    });
    console.log('Vendor:', {
      _id: vendor._id,
      vendor_name: vendor.vendor_name,
      contact_email: vendor.contact_email,
      user_id: vendor.user_id
    });

  } catch (error) {
    console.error('❌ Error during vendor registration test:', error);
    console.error('Error details:', error.message);
    if (error.errors) {
      console.error('Validation errors:', error.errors);
    }
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

testVendorRegistration();
