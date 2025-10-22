const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const Vendor = require('../models/Vendor');
const Category = require('../models/Category');
const { body, validationResult } = require('express-validator');

// @route   GET /api/services
// @desc    Get all services with populated vendor and category data
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, city, minPrice, maxPrice, vendor } = req.query;
    
    let query = {};
    
    if (category) query.category_id = category;
    if (city) query.city = new RegExp(city, 'i');
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (vendor) query.vendor_id = vendor;

    const services = await Service.find(query)
      .populate('vendor_id', 'vendor_name contact_email rating')
      .populate('category_id', 'category_name')
      .sort({ created_at: -1 });

    res.json(services);
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/services/:id
// @desc    Get service by ID with populated data
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('vendor_id', 'vendor_name contact_email business_address phone_number rating total_reviews')
      .populate('category_id', 'category_name description');

    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    console.error('Error fetching service:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/services
// @desc    Create new service
// @access  Public
router.post('/', [
  body('vendor_id').isMongoId().withMessage('Valid vendor ID is required'),
  body('title').trim().isLength({ min: 1 }).withMessage('Service title is required'),
  body('description').trim().isLength({ min: 1 }).withMessage('Service description is required'),
  body('price').isNumeric().withMessage('Valid price is required'),
  body('city').trim().isLength({ min: 1 }).withMessage('City is required'),
  body('category_name').trim().isLength({ min: 1 }).withMessage('Category name is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { vendor_id, title, description, price, city, category_name, images, availability } = req.body;

    // Verify vendor exists
    const vendor = await Vendor.findById(vendor_id);
    if (!vendor) {
      return res.status(400).json({ message: 'Vendor not found' });
    }

    // Find or create category
    let category = await Category.findOne({ category_name: category_name.toLowerCase() });
    if (!category) {
      // Create new category if it doesn't exist
      category = new Category({
        category_name: category_name.toLowerCase(),
        description: `Services related to ${category_name}`
      });
      await category.save();
      console.log(`Created new category: ${category_name}`);
    }

    const service = new Service({
      vendor_id,
      category_id: category._id,
      title,
      description,
      price,
      city,
      images: images || [],
      availability: availability || 'available'
    });

    await service.save();
    
    // Populate the response
    await service.populate('vendor_id', 'vendor_name contact_email');
    await service.populate('category_id', 'category_name');
    
    res.status(201).json(service);
  } catch (error) {
    console.error('Error creating service:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/services/:id
// @desc    Update service
// @access  Public
router.put('/:id', [
  body('title').optional().trim().isLength({ min: 1 }).withMessage('Service title cannot be empty'),
  body('description').optional().trim().isLength({ min: 1 }).withMessage('Service description cannot be empty'),
  body('price').optional().isNumeric().withMessage('Valid price is required'),
  body('city').optional().trim().isLength({ min: 1 }).withMessage('City cannot be empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const { title, description, price, city, images, availability } = req.body;
    
    if (title) service.title = title;
    if (description) service.description = description;
    if (price !== undefined) service.price = price;
    if (city) service.city = city;
    if (images !== undefined) service.images = images;
    if (availability) service.availability = availability;

    await service.save();
    
    // Populate the response
    await service.populate('vendor_id', 'vendor_name contact_email');
    await service.populate('category_id', 'category_name');
    
    res.json(service);
  } catch (error) {
    console.error('Error updating service:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/services/:id
// @desc    Delete service
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Error deleting service:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
