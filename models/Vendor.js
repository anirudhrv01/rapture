const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  vendor_name: {
    type: String,
    required: [true, 'Vendor name is required'],
    trim: true,
    maxlength: [150, 'Vendor name cannot exceed 150 characters']
  },
  contact_email: {
    type: String,
    required: [true, 'Contact email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  business_address: {
    type: String,
    trim: true,
    maxlength: [255, 'Address cannot exceed 255 characters']
  },
  phone_number: {
    type: String,
    trim: true,
    maxlength: [20, 'Phone number cannot exceed 20 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  total_reviews: {
    type: Number,
    default: 0,
    min: [0, 'Total reviews cannot be negative']
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Vendor', vendorSchema);
