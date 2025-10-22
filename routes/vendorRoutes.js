const express = require('express');
const router = express.Router();
const Vendor = require('../models/Vendor');
const { body, validationResult } = require('express-validator');

// @route   GET /api/vendors
// @desc    Get all vendors
// @access  Public
router.get('/', async (req, res) => {
  try {
    const vendors = await Vendor.find();
    res.json(vendors);
  } catch (error) {
    console.error('Error fetching vendors:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/vendors/:id
// @desc    Get vendor by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }
    res.json(vendor);
  } catch (error) {
    console.error('Error fetching vendor:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/vendors
// @desc    Create new vendor
// @access  Public
router.post('/', [
  body('vendor_name').trim().isLength({ min: 1 }).withMessage('Vendor name is required'),
  body('contact_email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('business_address').optional().trim(),
  body('phone_number').optional().isLength({ max: 20 }).withMessage('Phone number too long'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { vendor_name, contact_email, business_address, phone_number, description } = req.body;

    // Check if vendor already exists
    const existingVendor = await Vendor.findOne({ contact_email });
    if (existingVendor) {
      return res.status(400).json({ message: 'Vendor already exists with this email' });
    }

    const vendor = new Vendor({
      vendor_name,
      contact_email,
      business_address,
      phone_number,
      description
    });

    await vendor.save();
    res.status(201).json(vendor);
  } catch (error) {
    console.error('Error creating vendor:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/vendors/:id
// @desc    Update vendor
// @access  Public
router.put('/:id', [
  body('vendor_name').optional().trim().isLength({ min: 1 }).withMessage('Vendor name cannot be empty'),
  body('contact_email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('business_address').optional().trim(),
  body('phone_number').optional().isLength({ max: 20 }).withMessage('Phone number too long'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const { vendor_name, contact_email, business_address, phone_number, description } = req.body;
    
    if (vendor_name) vendor.vendor_name = vendor_name;
    if (contact_email) vendor.contact_email = contact_email;
    if (business_address !== undefined) vendor.business_address = business_address;
    if (phone_number !== undefined) vendor.phone_number = phone_number;
    if (description !== undefined) vendor.description = description;

    await vendor.save();
    res.json(vendor);
  } catch (error) {
    console.error('Error updating vendor:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/vendors/:id
// @desc    Delete vendor
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    await Vendor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Vendor deleted successfully' });
  } catch (error) {
    console.error('Error deleting vendor:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
