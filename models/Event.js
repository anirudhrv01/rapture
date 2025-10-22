const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  event_name: {
    type: String,
    required: [true, 'Event name is required'],
    trim: true,
    maxlength: [150, 'Event name cannot exceed 150 characters']
  },
  event_date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  event_location: {
    type: String,
    trim: true,
    maxlength: [255, 'Event location cannot exceed 255 characters']
  },
  event_type: {
    type: String,
    enum: ['wedding', 'birthday', 'corporate', 'college_fest', 'anniversary', 'other'],
    default: 'other'
  },
  guest_count: {
    type: Number,
    min: [1, 'Guest count must be at least 1']
  },
  budget: {
    type: Number,
    min: [0, 'Budget cannot be negative']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  status: {
    type: String,
    enum: ['planning', 'confirmed', 'completed', 'cancelled'],
    default: 'planning'
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for better query performance
eventSchema.index({ user_id: 1, event_date: 1 });
eventSchema.index({ event_type: 1, event_date: 1 });

module.exports = mongoose.model('Event', eventSchema);
