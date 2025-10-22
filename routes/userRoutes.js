const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const { body, validationResult } = require('express-validator');

// @route   GET /api/users
// @desc    Get all users
// @access  Public
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password_hash');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password_hash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/:id/vendor
// @desc    Get vendor profile for user
// @access  Public
router.get('/:id/vendor', async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ user_id: req.params.id });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }
    res.json(vendor);
  } catch (error) {
    console.error('Error fetching vendor profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 1 }).withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password_hash;
    
    res.json({
      message: 'Login successful',
      user: userResponse
    });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users
// @desc    Create new user
// @access  Public
router.post('/', [
  body('full_name').trim().isLength({ min: 1 }).withMessage('Full name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password_hash').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone_number').optional().isLength({ max: 20 }).withMessage('Phone number too long'),
  body('user_type').optional().isIn(['customer', 'vendor']).withMessage('User type must be customer or vendor')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { full_name, email, password_hash, phone_number, user_type = 'customer' } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = new User({
      full_name,
      email,
      password_hash,
      phone_number,
      user_type
    });

    await user.save();
    
    // If user is a vendor, create vendor profile
    if (user_type === 'vendor') {
      const vendor = new Vendor({
        user_id: user._id,
        vendor_name: full_name,
        contact_email: email,
        phone_number: phone_number,
        description: `Professional vendor services by ${full_name}`
      });
      await vendor.save();
      console.log(`Created vendor profile for user: ${email}`);
    }
    
    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password_hash;
    
    res.status(201).json(userResponse);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Public
router.put('/:id', [
  body('full_name').optional().trim().isLength({ min: 1 }).withMessage('Full name cannot be empty'),
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone_number').optional().isLength({ max: 20 }).withMessage('Phone number too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { full_name, email, phone_number } = req.body;
    
    if (full_name) user.full_name = full_name;
    if (email) user.email = email;
    if (phone_number !== undefined) user.phone_number = phone_number;

    await user.save();
    
    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password_hash;
    
    res.json(userResponse);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete user
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
