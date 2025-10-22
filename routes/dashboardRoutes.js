const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Service = require('../models/Service');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Category = require('../models/Category');

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalVendors,
      totalServices,
      totalEvents,
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings
    ] = await Promise.all([
      User.countDocuments(),
      Vendor.countDocuments(),
      Service.countDocuments(),
      Event.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'cancelled' })
    ]);

    res.json({
      totalUsers,
      totalVendors,
      totalServices,
      totalEvents,
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      bookingSuccessRate: totalBookings > 0 ? ((confirmedBookings / totalBookings) * 100).toFixed(2) : 0
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/bookings-with-details
// @desc    Get all bookings with full details (Complex JOIN)
// @access  Public
router.get('/bookings-with-details', async (req, res) => {
  try {
    const bookings = await Booking.find()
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

    // Transform data to match frontend expectations
    const transformedBookings = bookings.map(booking => ({
      booking_id: booking._id,
      event_name: booking.event_id?.event_name || 'N/A',
      user_name: booking.event_id?.user_id?.full_name || 'N/A',
      service_title: booking.service_id?.title || 'N/A',
      vendor_name: booking.service_id?.vendor_id?.vendor_name || 'N/A',
      category_name: booking.service_id?.category_id?.category_name || 'N/A',
      status: booking.status,
      total_amount: booking.total_amount,
      service_date: booking.service_date,
      booking_date: booking.booking_date
    }));

    res.json(transformedBookings);
  } catch (error) {
    console.error('Error fetching bookings with details:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/services-with-details
// @desc    Get all services with vendor and category details
// @access  Public
router.get('/services-with-details', async (req, res) => {
  try {
    const services = await Service.find()
      .populate('vendor_id', 'vendor_name contact_email rating total_reviews')
      .populate('category_id', 'category_name description')
      .sort({ created_at: -1 });

    // Transform data to match frontend expectations
    const transformedServices = services.map(service => ({
      service_id: service._id,
      title: service.title,
      description: service.description,
      price: service.price,
      city: service.city,
      vendor_name: service.vendor_id?.vendor_name || 'N/A',
      category_name: service.category_id?.category_name || 'N/A',
      vendor_rating: service.vendor_id?.rating || 0,
      availability: service.availability
    }));

    res.json(transformedServices);
  } catch (error) {
    console.error('Error fetching services with details:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/top-vendors
// @desc    Get top vendors by booking count
// @access  Public
router.get('/top-vendors', async (req, res) => {
  try {
    const topVendors = await Booking.aggregate([
      {
        $lookup: {
          from: 'services',
          localField: 'service_id',
          foreignField: '_id',
          as: 'service'
        }
      },
      {
        $unwind: '$service'
      },
      {
        $lookup: {
          from: 'vendors',
          localField: 'service.vendor_id',
          foreignField: '_id',
          as: 'vendor'
        }
      },
      {
        $unwind: '$vendor'
      },
      {
        $group: {
          _id: '$vendor._id',
          vendor_name: { $first: '$vendor.vendor_name' },
          total_bookings: { $sum: 1 },
          confirmed_bookings: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
          },
          total_revenue: { $sum: '$total_amount' }
        }
      },
      {
        $sort: { total_bookings: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json(topVendors);
  } catch (error) {
    console.error('Error fetching top vendors:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/category-stats
// @desc    Get statistics by category
// @access  Public
router.get('/category-stats', async (req, res) => {
  try {
    const categoryStats = await Booking.aggregate([
      {
        $lookup: {
          from: 'services',
          localField: 'service_id',
          foreignField: '_id',
          as: 'service'
        }
      },
      {
        $unwind: '$service'
      },
      {
        $lookup: {
          from: 'categories',
          localField: 'service.category_id',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $unwind: '$category'
      },
      {
        $group: {
          _id: '$category._id',
          category_name: { $first: '$category.category_name' },
          total_bookings: { $sum: 1 },
          confirmed_bookings: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
          },
          total_revenue: { $sum: '$total_amount' },
          avg_booking_value: { $avg: '$total_amount' }
        }
      },
      {
        $sort: { total_bookings: -1 }
      }
    ]);

    res.json(categoryStats);
  } catch (error) {
    console.error('Error fetching category stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/recent-activity
// @desc    Get recent activity across all entities
// @access  Public
router.get('/recent-activity', async (req, res) => {
  try {
    const [recentBookings, recentServices, recentEvents] = await Promise.all([
      Booking.find()
        .populate({
          path: 'event_id',
          populate: { path: 'user_id', select: 'full_name' }
        })
        .populate({
          path: 'service_id',
          populate: { path: 'vendor_id', select: 'vendor_name' }
        })
        .sort({ booking_date: -1 })
        .limit(5),
      
      Service.find()
        .populate('vendor_id', 'vendor_name')
        .populate('category_id', 'category_name')
        .sort({ created_at: -1 })
        .limit(5),
      
      Event.find()
        .populate('user_id', 'full_name')
        .sort({ created_at: -1 })
        .limit(5)
    ]);

    res.json({
      recentBookings,
      recentServices,
      recentEvents
    });
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
