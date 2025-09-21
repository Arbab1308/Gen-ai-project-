const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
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

// @route   GET /api/products
// @desc    Get all products with filtering and pagination
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      category,
      craftType,
      minPrice,
      maxPrice,
      artisanId,
      featured,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 20
    } = req.query;

    // Build query
    const query = { status: 'active' };
    
    if (category) query.category = category;
    if (craftType) query.craftType = new RegExp(craftType, 'i');
    if (artisanId) query.artisanId = artisanId;
    if (featured !== undefined) query.featured = featured === 'true';
    
    if (minPrice || maxPrice) {
      query['price.amount'] = {};
      if (minPrice) query['price.amount'].$gte = parseFloat(minPrice);
      if (maxPrice) query['price.amount'].$lte = parseFloat(maxPrice);
    }

    // Sort options
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortOptions = {};
    sortOptions[sort] = sortOrder;

    // Execute query
    const products = await Product.find(query)
      .populate('artisanId', 'name craft location averageRating')
      .select('-__v')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      data: products,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        count: products.length,
        totalRecords: total
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', [
  param('id').isMongoId().withMessage('Invalid product ID')
], handleValidationErrors, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('artisanId', 'name craft location averageRating profileImage')
      .select('-__v');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Increment view count
    await product.incrementViews();

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
});

// @route   POST /api/products
// @desc    Create new product
// @access  Private
router.post('/', [
  body('name').notEmpty().trim().withMessage('Product name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('artisanId').isMongoId().withMessage('Valid artisan ID is required'),
  body('craftType').notEmpty().trim().withMessage('Craft type is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('price.amount').isNumeric().withMessage('Price amount must be a number'),
], handleValidationErrors, async (req, res) => {
  try {
    const productData = req.body;
    const product = new Product(productData);
    await product.save();

    // Populate artisan data before sending response
    await product.populate('artisanId', 'name craft location');

    res.status(201).json({
      success: true,
      data: product,
      message: 'Product created successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private
router.put('/:id', [
  param('id').isMongoId().withMessage('Invalid product ID'),
], handleValidationErrors, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('artisanId', 'name craft location');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      data: product,
      message: 'Product updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
});

// @route   GET /api/products/featured/list
// @desc    Get featured products
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const products = await Product.findFeatured(parseInt(limit));

    res.json({
      success: true,
      data: products,
      message: 'Featured products retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured products',
      error: error.message
    });
  }
});

// @route   GET /api/products/categories/list
// @desc    Get available product categories
// @access  Public
router.get('/categories/list', async (req, res) => {
  try {
    // Get categories from the schema enum
    const categories = Product.schema.paths.category.enumValues;
    
    res.json({
      success: true,
      data: categories,
      count: categories.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
});

// @route   GET /api/products/artisan/:artisanId
// @desc    Get products by artisan
// @access  Public
router.get('/artisan/:artisanId', [
  param('artisanId').isMongoId().withMessage('Invalid artisan ID')
], handleValidationErrors, async (req, res) => {
  try {
    const { limit = 20, sort } = req.query;
    const products = await Product.findByArtisan(req.params.artisanId, {
      limit: parseInt(limit),
      sort: sort ? JSON.parse(sort) : undefined
    });

    res.json({
      success: true,
      data: products,
      count: products.length,
      message: 'Products retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
});

// @route   POST /api/products/:id/reviews
// @desc    Add product review
// @access  Private
router.post('/:id/reviews', [
  param('id').isMongoId().withMessage('Invalid product ID'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('userName').notEmpty().trim().withMessage('User name is required'),
  body('comment').optional().trim()
], handleValidationErrors, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const review = {
      userName: req.body.userName,
      rating: req.body.rating,
      comment: req.body.comment || ''
    };

    await product.addReview(review);

    res.status(201).json({
      success: true,
      data: review,
      message: 'Review added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add review',
      error: error.message
    });
  }
});

module.exports = router;