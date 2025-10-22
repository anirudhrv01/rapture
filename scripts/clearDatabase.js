const mongoose = require('mongoose');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Category = require('../models/Category');
const Service = require('../models/Service');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
require('dotenv').config();

const clearDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rapture_events');
    console.log('Connected to MongoDB');

    // Clear all collections
    console.log('Clearing all collections...');
    
    const userResult = await User.deleteMany({});
    console.log(`Deleted ${userResult.deletedCount} users`);
    
    const vendorResult = await Vendor.deleteMany({});
    console.log(`Deleted ${vendorResult.deletedCount} vendors`);
    
    const categoryResult = await Category.deleteMany({});
    console.log(`Deleted ${categoryResult.deletedCount} categories`);
    
    const serviceResult = await Service.deleteMany({});
    console.log(`Deleted ${serviceResult.deletedCount} services`);
    
    const eventResult = await Event.deleteMany({});
    console.log(`Deleted ${eventResult.deletedCount} events`);
    
    const bookingResult = await Booking.deleteMany({});
    console.log(`Deleted ${bookingResult.deletedCount} bookings`);

    console.log('\n✅ Database cleared successfully!');
    console.log('All example data has been removed.');
    console.log('You can now register new users and they will have the user_type field properly set.');

  } catch (error) {
    console.error('Error clearing database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

clearDatabase();
