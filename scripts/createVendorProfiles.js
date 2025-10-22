const mongoose = require('mongoose');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
require('dotenv').config();

const createVendorProfiles = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rapture_events');
    console.log('Connected to MongoDB');

    // Find all users with user_type 'vendor' who don't have vendor profiles
    const vendorUsers = await User.find({ user_type: 'vendor' });
    console.log(`Found ${vendorUsers.length} vendor users`);

    for (const user of vendorUsers) {
      // Check if vendor profile already exists
      const existingVendor = await Vendor.findOne({ user_id: user._id });
      
      if (!existingVendor) {
        // Create vendor profile
        const vendor = new Vendor({
          user_id: user._id,
          vendor_name: user.full_name,
          contact_email: user.email,
          phone_number: user.phone_number || '',
          description: `Professional vendor services by ${user.full_name}`
        });
        
        await vendor.save();
        console.log(`✅ Created vendor profile for: ${user.email}`);
      } else {
        console.log(`⚠️  Vendor profile already exists for: ${user.email}`);
      }
    }

    console.log('\n🎉 Vendor profile creation completed!');
    
    // Show all vendors
    const allVendors = await Vendor.find().populate('user_id', 'full_name email user_type');
    console.log('\n📋 All vendor profiles:');
    allVendors.forEach(vendor => {
      console.log(`- ${vendor.vendor_name} (${vendor.contact_email}) - User: ${vendor.user_id.full_name}`);
    });

  } catch (error) {
    console.error('Error creating vendor profiles:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

createVendorProfiles();
