const express = require('express');
const router = express.Router();
const Artisan = require('../models/Artisan');
const { body, validationResult, param } = require('express-validator');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// @route   GET /api/artisans
// @desc    Get all artisans with optional filtering
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      craft,
      city,
      country,
      isVerified,
      minRating,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    if (craft) query.craft = new RegExp(craft, 'i');
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (country) query['location.country'] = new RegExp(country, 'i');
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    if (minRating) query.averageRating = { $gte: parseFloat(minRating) };

    // Sort options
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = {};
    sortOptions[sort] = sortOrder;

    // Execute query
    const artisans = await Artisan.find(query)
      .select('-__v')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Artisan.countDocuments(query);

    res.json({
      success: true,
      data: artisans,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: artisans.length,
        totalRecords: total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch artisans',
      error: error.message
    });
  }
});

// @route   GET /api/artisans/:id
// @desc    Get single artisan
// @access  Public
router.get('/:id', [
  param('id').isMongoId().withMessage('Invalid artisan ID')
], handleValidationErrors, async (req, res) => {
  try {
    const artisan = await Artisan.findById(req.params.id).select('-__v');
    
    if (!artisan) {
      return res.status(404).json({
        success: false,
        message: 'Artisan not found'
      });
    }

    // Update last active if it's the artisan's own profile
    // (In a real app, you'd check authentication here)

    res.json({
      success: true,
      data: artisan
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch artisan',
      error: error.message
    });
  }
});

// @route   POST /api/artisans
// @desc    Create new artisan profile
// @access  Private (would require auth in real app)
router.post('/', [
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('craft').notEmpty().trim().withMessage('Craft type is required'),
  body('yearsOfExperience').isNumeric().withMessage('Years of experience must be a number'),
], handleValidationErrors, async (req, res) => {
  try {
    const artisanData = req.body;
    
    // Check if artisan already exists
    const existingArtisan = await Artisan.findOne({ email: artisanData.email });
    if (existingArtisan) {
      return res.status(400).json({
        success: false,
        message: 'Artisan with this email already exists'
      });
    }

    const artisan = new Artisan(artisanData);
    await artisan.save();

    res.status(201).json({
      success: true,
      data: artisan,
      message: 'Artisan profile created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create artisan profile',
      error: error.message
    });
  }
});

// @route   PUT /api/artisans/:id
// @desc    Update artisan profile
// @access  Private
router.put('/:id', [
  param('id').isMongoId().withMessage('Invalid artisan ID'),
  body('name').optional().trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('craft').optional().trim(),
  body('yearsOfExperience').optional().isNumeric(),
], handleValidationErrors, async (req, res) => {
  try {
    const artisan = await Artisan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!artisan) {
      return res.status(404).json({
        success: false,
        message: 'Artisan not found'
      });
    }

    res.json({
      success: true,
      data: artisan,
      message: 'Artisan profile updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update artisan profile',
      error: error.message
    });
  }
});

// @route   GET /api/artisans/search/craft-types
// @desc    Get available craft types
// @access  Public
router.get('/search/craft-types', async (req, res) => {
  try {
    const craftTypes = await Artisan.distinct('craft', { isActive: true });
    
    res.json({
      success: true,
      data: craftTypes.sort(),
      count: craftTypes.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch craft types',
      error: error.message
    });
  }
});

// @route   GET /api/artisans/featured
// @desc    Get featured/top-rated artisans
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const artisans = await Artisan.find({
      isActive: true,
      isVerified: true,
      averageRating: { $gte: 4.0 }
    })
    .select('name craft location averageRating totalReviews profileImage')
    .sort({ averageRating: -1, totalReviews: -1 })
    .limit(parseInt(limit));

    res.json({
      success: true,
      data: artisans,
      message: 'Featured artisans retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured artisans',
      error: error.message
    });
  }
});

module.exports = router;