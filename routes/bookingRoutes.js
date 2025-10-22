const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Service = require('../models/Service');
const { body, validationResult } = require('express-validator');

// @route   GET /api/bookings
// @desc    Get all bookings with populated data (JOIN equivalent)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { event_id, service_id, status, user_id } = req.query;
    
    let query = {};
    
    if (event_id) query.event_id = event_id;
    if (service_id) query.service_id = service_id;
    if (status) query.status = status;

    let bookings = await Booking.find(query)
      .populate('user_id', 'full_name email')
      .populate({
        path: 'event_id',
        populate: {
          path: 'user_id',
          select: 'full_name email'
        }
      })
      .populate({
        path: 'service_id',
        populate: [
          {
            path: 'vendor_id',
            select: 'vendor_name contact_email rating'
          },
          {
            path: 'category_id',
            select: 'category_name'
          }
        ]
      })
      .sort({ booking_date: -1 });

    // Filter by user_id if provided
    if (user_id) {
      bookings = bookings.filter(booking => 
        booking.user_id && booking.user_id._id.toString() === user_id
      );
    }

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get booking by ID with populated data
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: 'event_id',
        populate: {
          path: 'user_id',
          select: 'full_name email phone_number'
        }
      })
      .populate({
        path: 'service_id',
        populate: [
          {
            path: 'vendor_id',
            select: 'vendor_name contact_email business_address phone_number rating'
          },
          {
            path: 'category_id',
            select: 'category_name description'
          }
        ]
      });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Public
router.post('/', [
  body('user_id').isMongoId().withMessage('Valid user ID is required'),
  body('service_id').isMongoId().withMessage('Valid service ID is required'),
  body('total_amount').isNumeric().withMessage('Valid total amount is required'),
  body('service_date').isISO8601().withMessage('Valid service date is required'),
  body('event_id').optional().isMongoId().withMessage('Valid event ID is required'),
  body('service_time').optional().trim(),
  body('special_requirements').optional().isLength({ max: 500 }).withMessage('Special requirements too long'),
  body('customer_notes').optional().isLength({ max: 500 }).withMessage('Customer notes too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { user_id, service_id, total_amount, service_date, event_id, service_time, special_requirements, customer_notes } = req.body;

    // Verify user exists
    const User = require('../models/User');
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    // Verify service exists
    const service = await Service.findById(service_id);
    if (!service) {
      return res.status(400).json({ message: 'Service not found' });
    }

    // Verify event exists if provided
    let event = null;
    if (event_id) {
      event = await Event.findById(event_id);
      if (!event) {
        return res.status(400).json({ message: 'Event not found' });
      }
    }

    const booking = new Booking({
      user_id,
      service_id,
      event_id: event_id || null,
      total_amount,
      service_date,
      service_time,
      special_requirements,
      customer_notes
    });

    await booking.save();
    
    // Populate the response
    await booking.populate('user_id', 'full_name email');
    if (booking.event_id) {
      await booking.populate({
        path: 'event_id',
        populate: {
          path: 'user_id',
          select: 'full_name email'
        }
      });
    }
    await booking.populate({
      path: 'service_id',
      populate: [
        {
          path: 'vendor_id',
          select: 'vendor_name contact_email'
        },
        {
          path: 'category_id',
          select: 'category_name'
        }
      ]
    });
    
    res.status(201).json(booking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Public
router.put('/:id', [
  body('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Invalid status'),
  body('payment_status').optional().isIn(['pending', 'paid', 'refunded']).withMessage('Invalid payment status'),
  body('total_amount').optional().isNumeric().withMessage('Valid total amount is required'),
  body('service_date').optional().isISO8601().withMessage('Valid service date is required'),
  body('service_time').optional().trim(),
  body('special_requirements').optional().isLength({ max: 500 }).withMessage('Special requirements too long'),
  body('vendor_notes').optional().isLength({ max: 500 }).withMessage('Vendor notes too long'),
  body('customer_notes').optional().isLength({ max: 500 }).withMessage('Customer notes too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const { status, payment_status, total_amount, service_date, service_time, special_requirements, vendor_notes, customer_notes } = req.body;
    
    if (status) booking.status = status;
    if (payment_status) booking.payment_status = payment_status;
    if (total_amount !== undefined) booking.total_amount = total_amount;
    if (service_date) booking.service_date = service_date;
    if (service_time !== undefined) booking.service_time = service_time;
    if (special_requirements !== undefined) booking.special_requirements = special_requirements;
    if (vendor_notes !== undefined) booking.vendor_notes = vendor_notes;
    if (customer_notes !== undefined) booking.customer_notes = customer_notes;

    await booking.save();
    
    // Populate the response
    await booking.populate({
      path: 'event_id',
      populate: {
        path: 'user_id',
        select: 'full_name email'
      }
    });
    await booking.populate({
      path: 'service_id',
      populate: [
        {
          path: 'vendor_id',
          select: 'vendor_name contact_email'
        },
        {
          path: 'category_id',
          select: 'category_name'
        }
      ]
    });
    
    res.json(booking);
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/bookings/:id
// @desc    Delete booking
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
