const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

// Import models
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Category = require('../models/Category');
const Service = require('../models/Service');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rapture_events');
    console.log('MongoDB connected for seeding');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Sample data
const sampleUsers = [
  {
    full_name: 'Alice Johnson',
    email: 'alice@example.com',
    password_hash: 'password123',
    phone_number: '+1-555-0101'
  },
  {
    full_name: 'Bob Williams',
    email: 'bob@example.com',
    password_hash: 'password123',
    phone_number: '+1-555-0102'
  },
  {
    full_name: 'Charlie Davis',
    email: 'charlie@example.com',
    password_hash: 'password123',
    phone_number: '+1-555-0103'
  }
];

const sampleVendors = [
  {
    vendor_name: 'Tasty Bites Catering',
    contact_email: 'contact@tastybites.com',
    business_address: '123 Food St, Gourmet City',
    phone_number: '+1-555-0201',
    description: 'Professional catering services for all occasions',
    rating: 4.8,
    total_reviews: 45
  },
  {
    vendor_name: 'Elegant Designs',
    contact_email: 'info@elegantdesigns.net',
    business_address: '456 Decor Ave, Style Town',
    phone_number: '+1-555-0202',
    description: 'Beautiful decorations and event styling',
    rating: 4.6,
    total_reviews: 32
  },
  {
    vendor_name: 'Timeless Photos',
    contact_email: 'studio@timeless.com',
    business_address: '789 Lens Blvd, Picture Perfect',
    phone_number: '+1-555-0203',
    description: 'Professional photography services',
    rating: 4.9,
    total_reviews: 67
  },
  {
    vendor_name: 'Groove Masters DJ',
    contact_email: 'bookings@groovemasters.com',
    business_address: '321 Music Lane, Style Town',
    phone_number: '+1-555-0204',
    description: 'Top DJ services for all events',
    rating: 4.7,
    total_reviews: 28
  }
];

const sampleCategories = [
  {
    category_name: 'Catering',
    description: 'Food and beverage services',
    icon: '🍽️'
  },
  {
    category_name: 'Decorations',
    description: 'Event decoration and styling',
    icon: '🎨'
  },
  {
    category_name: 'Photography',
    description: 'Professional photography services',
    icon: '📸'
  },
  {
    category_name: 'Music',
    description: 'DJ and music services',
    icon: '🎵'
  }
];

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Vendor.deleteMany({});
    await Category.deleteMany({});
    await Service.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const users = await User.insertMany(sampleUsers);
    console.log(`Created ${users.length} users`);

    // Create vendors
    const vendors = await Vendor.insertMany(sampleVendors);
    console.log(`Created ${vendors.length} vendors`);

    // Create categories
    const categories = await Category.insertMany(sampleCategories);
    console.log(`Created ${categories.length} categories`);

    // Create services
    const services = [
      {
        vendor_id: vendors[0]._id, // Tasty Bites Catering
        category_id: categories[0]._id, // Catering
        title: 'Standard Buffet Package',
        description: 'A delicious buffet for up to 50 guests with a variety of dishes.',
        price: 1500.00,
        city: 'Gourmet City',
        availability: 'available',
        rating: 4.8,
        total_bookings: 12
      },
      {
        vendor_id: vendors[0]._id, // Tasty Bites Catering
        category_id: categories[0]._id, // Catering
        title: 'Premium Plated Dinner',
        description: 'An exquisite 5-course plated dinner with premium ingredients.',
        price: 4500.00,
        city: 'Gourmet City',
        availability: 'available',
        rating: 4.9,
        total_bookings: 8
      },
      {
        vendor_id: vendors[1]._id, // Elegant Designs
        category_id: categories[1]._id, // Decorations
        title: 'Rustic Wedding Decor',
        description: 'Beautiful rustic-themed decorations for your special day.',
        price: 2200.00,
        city: 'Style Town',
        availability: 'available',
        rating: 4.6,
        total_bookings: 15
      },
      {
        vendor_id: vendors[2]._id, // Timeless Photos
        category_id: categories[2]._id, // Photography
        title: 'Full-Day Photo Coverage',
        description: '8 hours of professional photography with edited photos.',
        price: 1800.00,
        city: 'Picture Perfect',
        availability: 'available',
        rating: 4.9,
        total_bookings: 23
      },
      {
        vendor_id: vendors[3]._id, // Groove Masters DJ
        category_id: categories[3]._id, // Music
        title: 'Live DJ Set - 4 Hours',
        description: 'Top hits and classics to keep your party alive.',
        price: 800.00,
        city: 'Style Town',
        availability: 'available',
        rating: 4.7,
        total_bookings: 18
      },
      {
        vendor_id: vendors[1]._id, // Elegant Designs
        category_id: categories[1]._id, // Decorations
        title: 'Corporate Event Setup',
        description: 'Sleek decorations for your business event.',
        price: 1900.00,
        city: 'Picture Perfect',
        availability: 'available',
        rating: 4.5,
        total_bookings: 9
      }
    ];

    const createdServices = await Service.insertMany(services);
    console.log(`Created ${createdServices.length} services`);

    // Create events
    const events = [
      {
        user_id: users[0]._id, // Alice Johnson
        event_name: 'Alice\'s Graduation Party',
        event_date: new Date('2025-06-20'),
        event_location: 'Grand Hall, Gourmet City',
        event_type: 'college_fest',
        guest_count: 50,
        budget: 5000,
        description: 'Celebrating graduation with friends and family',
        status: 'confirmed'
      },
      {
        user_id: users[1]._id, // Bob Williams
        event_name: 'Bob\'s Wedding Anniversary',
        event_date: new Date('2025-08-15'),
        event_location: 'The Gardens, Style Town',
        event_type: 'anniversary',
        guest_count: 30,
        budget: 3000,
        description: 'Celebrating 10 years of marriage',
        status: 'confirmed'
      },
      {
        user_id: users[0]._id, // Alice Johnson
        event_name: 'Summer Charity Gala',
        event_date: new Date('2025-07-30'),
        event_location: 'Convention Center, Picture Perfect',
        event_type: 'corporate',
        guest_count: 100,
        budget: 10000,
        description: 'Annual charity fundraising event',
        status: 'planning'
      }
    ];

    const createdEvents = await Event.insertMany(events);
    console.log(`Created ${createdEvents.length} events`);

    // Create bookings
    const bookings = [
      {
        event_id: createdEvents[0]._id, // Alice's Graduation Party
        service_id: createdServices[0]._id, // Standard Buffet Package
        total_amount: 1500.00,
        service_date: new Date('2025-06-20'),
        service_time: '6:00 PM',
        status: 'confirmed',
        payment_status: 'paid',
        special_requirements: 'Vegetarian options required',
        customer_notes: 'Please arrive 30 minutes early for setup'
      },
      {
        event_id: createdEvents[0]._id, // Alice's Graduation Party
        service_id: createdServices[4]._id, // Live DJ Set
        total_amount: 800.00,
        service_date: new Date('2025-06-20'),
        service_time: '7:00 PM',
        status: 'confirmed',
        payment_status: 'paid',
        special_requirements: 'Play graduation songs',
        customer_notes: 'Need sound system for outdoor venue'
      },
      {
        event_id: createdEvents[1]._id, // Bob's Wedding Anniversary
        service_id: createdServices[2]._id, // Rustic Wedding Decor
        total_amount: 2200.00,
        service_date: new Date('2025-08-15'),
        service_time: '4:00 PM',
        status: 'pending',
        payment_status: 'pending',
        special_requirements: 'Rustic theme with warm colors',
        customer_notes: 'Outdoor garden setting'
      },
      {
        event_id: createdEvents[1]._id, // Bob's Wedding Anniversary
        service_id: createdServices[3]._id, // Full-Day Photo Coverage
        total_amount: 1800.00,
        service_date: new Date('2025-08-15'),
        service_time: '3:00 PM',
        status: 'confirmed',
        payment_status: 'paid',
        special_requirements: 'Candid shots preferred',
        customer_notes: 'Include family photos'
      },
      {
        event_id: createdEvents[2]._id, // Summer Charity Gala
        service_id: createdServices[1]._id, // Premium Plated Dinner
        total_amount: 4500.00,
        service_date: new Date('2025-07-30'),
        service_time: '7:00 PM',
        status: 'cancelled',
        payment_status: 'refunded',
        special_requirements: 'Formal dining setup',
        customer_notes: 'Cancelled due to venue change'
      }
    ];

    const createdBookings = await Booking.insertMany(bookings);
    console.log(`Created ${createdBookings.length} bookings`);

    console.log('Database seeding completed successfully!');
    console.log('\nSummary:');
    console.log(`- Users: ${users.length}`);
    console.log(`- Vendors: ${vendors.length}`);
    console.log(`- Categories: ${categories.length}`);
    console.log(`- Services: ${createdServices.length}`);
    console.log(`- Events: ${createdEvents.length}`);
    console.log(`- Bookings: ${createdBookings.length}`);

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run the seeding
connectDB().then(() => {
  seedDatabase();
});
