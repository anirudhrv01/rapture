const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

// @route   GET /api/events
// @desc    Get all events with populated user data
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { user_id, event_type, status } = req.query;
    
    let query = {};
    
    if (user_id) query.user_id = user_id;
    if (event_type) query.event_type = event_type;
    if (status) query.status = status;

    const events = await Event.find(query)
      .populate('user_id', 'full_name email')
      .sort({ event_date: 1 });

    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/events/:id
// @desc    Get event by ID with populated data
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('user_id', 'full_name email phone_number');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/events
// @desc    Create new event
// @access  Public
router.post('/', [
  body('user_id').isMongoId().withMessage('Valid user ID is required'),
  body('event_name').trim().isLength({ min: 1 }).withMessage('Event name is required'),
  body('event_date').isISO8601().withMessage('Valid event date is required'),
  body('event_location').optional().trim(),
  body('event_type').optional().isIn(['wedding', 'birthday', 'corporate', 'college_fest', 'anniversary', 'other']).withMessage('Invalid event type'),
  body('guest_count').optional().isInt({ min: 1 }).withMessage('Guest count must be at least 1'),
  body('budget').optional().isNumeric().withMessage('Valid budget is required'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { user_id, event_name, event_date, event_location, event_type, guest_count, budget, description } = req.body;

    // Verify user exists
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    const event = new Event({
      user_id,
      event_name,
      event_date,
      event_location,
      event_type,
      guest_count,
      budget,
      description
    });

    await event.save();
    
    // Populate the response
    await event.populate('user_id', 'full_name email');
    
    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Public
router.put('/:id', [
  body('event_name').optional().trim().isLength({ min: 1 }).withMessage('Event name cannot be empty'),
  body('event_date').optional().isISO8601().withMessage('Valid event date is required'),
  body('event_location').optional().trim(),
  body('event_type').optional().isIn(['wedding', 'birthday', 'corporate', 'college_fest', 'anniversary', 'other']).withMessage('Invalid event type'),
  body('guest_count').optional().isInt({ min: 1 }).withMessage('Guest count must be at least 1'),
  body('budget').optional().isNumeric().withMessage('Valid budget is required'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long'),
  body('status').optional().isIn(['planning', 'confirmed', 'completed', 'cancelled']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const { event_name, event_date, event_location, event_type, guest_count, budget, description, status } = req.body;
    
    if (event_name) event.event_name = event_name;
    if (event_date) event.event_date = event_date;
    if (event_location !== undefined) event.event_location = event_location;
    if (event_type) event.event_type = event_type;
    if (guest_count !== undefined) event.guest_count = guest_count;
    if (budget !== undefined) event.budget = budget;
    if (description !== undefined) event.description = description;
    if (status) event.status = status;

    await event.save();
    
    // Populate the response
    await event.populate('user_id', 'full_name email');
    
    res.json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete event
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
