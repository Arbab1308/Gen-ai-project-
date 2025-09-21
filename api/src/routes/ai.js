const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { body, validationResult } = require('express-validator');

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

// @route   POST /api/ai/generate/product-description
// @desc    Generate AI-powered product description
// @access  Public
router.post('/generate/product-description', [
  body('name').notEmpty().withMessage('Product name is required'),
  body('artisan').notEmpty().withMessage('Artisan name is required'),
  body('craftType').notEmpty().withMessage('Craft type is required'),
], handleValidationErrors, async (req, res) => {
  try {
    const productData = req.body;
    const result = await aiService.generateProductDescription(productData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          description: result.content,
          usage: result.usage
        },
        message: 'Product description generated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate product description',
      error: error.message
    });
  }
});

// @route   POST /api/ai/generate/artisan-bio
// @desc    Generate AI-powered artisan biography
// @access  Public
router.post('/generate/artisan-bio', [
  body('name').notEmpty().withMessage('Artisan name is required'),
  body('craft').notEmpty().withMessage('Craft is required'),
  body('yearsOfExperience').isNumeric().withMessage('Years of experience must be a number'),
], handleValidationErrors, async (req, res) => {
  try {
    const artisanData = req.body;
    const result = await aiService.generateArtisanBio(artisanData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          biography: result.content,
          usage: result.usage
        },
        message: 'Artisan biography generated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate artisan biography',
      error: error.message
    });
  }
});

// @route   POST /api/ai/generate/social-media
// @desc    Generate social media content
// @access  Public
router.post('/generate/social-media', [
  body('name').notEmpty().withMessage('Product name is required'),
  body('artisan').notEmpty().withMessage('Artisan name is required'),
  body('platform').isIn(['instagram', 'facebook', 'twitter']).withMessage('Invalid platform'),
], handleValidationErrors, async (req, res) => {
  try {
    const { platform, ...productData } = req.body;
    const result = await aiService.generateSocialMediaContent(productData, platform);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          content: result.content,
          platform,
          usage: result.usage
        },
        message: `${platform} content generated successfully`
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate social media content',
      error: error.message
    });
  }
});

// @route   POST /api/ai/generate/marketing-copy
// @desc    Generate marketing copy
// @access  Public
router.post('/generate/marketing-copy', [
  body('name').notEmpty().withMessage('Product name is required'),
  body('artisan').notEmpty().withMessage('Artisan name is required'),
  body('copyType').isIn(['email', 'ad', 'website', 'newsletter']).withMessage('Invalid copy type'),
], handleValidationErrors, async (req, res) => {
  try {
    const { copyType, ...productData } = req.body;
    const result = await aiService.generateMarketingCopy(productData, copyType);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          content: result.content,
          copyType,
          usage: result.usage
        },
        message: `${copyType} copy generated successfully`
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate marketing copy',
      error: error.message
    });
  }
});

// @route   POST /api/ai/generate/craft-story
// @desc    Generate craft story
// @access  Public
router.post('/generate/craft-story', [
  body('name').notEmpty().withMessage('Craft name is required'),
  body('origin').notEmpty().withMessage('Craft origin is required'),
], handleValidationErrors, async (req, res) => {
  try {
    const craftData = req.body;
    const result = await aiService.generateCraftStory(craftData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          story: result.content,
          usage: result.usage
        },
        message: 'Craft story generated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate craft story',
      error: error.message
    });
  }
});

// @route   POST /api/ai/generate/seo-content
// @desc    Generate SEO-optimized content
// @access  Public
router.post('/generate/seo-content', [
  body('name').notEmpty().withMessage('Product name is required'),
  body('category').notEmpty().withMessage('Product category is required'),
], handleValidationErrors, async (req, res) => {
  try {
    const productData = req.body;
    const result = await aiService.generateSEOContent(productData);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          seoContent: result.content,
          usage: result.usage
        },
        message: 'SEO content generated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate SEO content',
      error: error.message
    });
  }
});

// @route   POST /api/ai/generate/custom
// @desc    Generate custom content with user-provided prompt
// @access  Public
router.post('/generate/custom', [
  body('prompt').notEmpty().withMessage('Prompt is required'),
  body('prompt').isLength({ min: 10, max: 1000 }).withMessage('Prompt must be between 10 and 1000 characters'),
], handleValidationErrors, async (req, res) => {
  try {
    const { prompt, options = {} } = req.body;
    const result = await aiService.generateContent(prompt, options);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          content: result.content,
          usage: result.usage
        },
        message: 'Custom content generated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate custom content',
      error: error.message
    });
  }
});

// @route   GET /api/ai/demo
// @desc    Generate demo content for showcase
// @access  Public
router.get('/demo', async (req, res) => {
  try {
    // Demo product data
    const demoProduct = {
      name: 'Handwoven Indigo Scarf',
      artisan: 'Maya Patel',
      craftType: 'Traditional Weaving',
      materials: ['Organic Cotton', 'Natural Indigo Dye'],
      region: 'Gujarat, India',
      culturalSignificance: 'Traditional block printing techniques passed down through generations'
    };

    const demoArtisan = {
      name: 'Maya Patel',
      craft: 'Indigo Dyeing and Weaving',
      yearsOfExperience: 25,
      location: 'Kutch, Gujarat',
      techniques: ['Block Printing', 'Natural Dyeing', 'Hand Weaving'],
      culturalBackground: 'Third-generation artisan from the Khatri community'
    };

    // Generate multiple content types
    const [productDescription, artisanBio, socialMedia, craftStory] = await Promise.all([
      aiService.generateProductDescription(demoProduct),
      aiService.generateArtisanBio(demoArtisan),
      aiService.generateSocialMediaContent(demoProduct, 'instagram'),
      aiService.generateCraftStory({
        name: 'Indigo Dyeing',
        origin: 'Ancient India',
        history: 'Dating back over 4000 years',
        techniques: ['Natural fermentation', 'Block printing', 'Resist dyeing'],
        culturalImportance: 'Sacred color in Indian tradition, symbol of prosperity'
      })
    ]);

    res.json({
      success: true,
      message: '🎨 Village Marketplace AI Demo - Live Content Generation',
      timestamp: new Date().toISOString(),
      demo: {
        productDescription: productDescription.success ? productDescription.content : 'Demo content unavailable',
        artisanBiography: artisanBio.success ? artisanBio.content : 'Demo content unavailable',
        socialMediaPost: socialMedia.success ? socialMedia.content : 'Demo content unavailable',
        craftStory: craftStory.success ? craftStory.content : 'Demo content unavailable'
      },
      capabilities: [
        'AI-powered product descriptions',
        'Artisan biographies and stories',
        'Social media content generation',
        'Marketing copy and SEO content',
        'Cultural heritage preservation',
        'Multi-platform content optimization'
      ],
      note: 'This content is generated in real-time using AI to help traditional artisans tell their authentic stories.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Demo generation failed',
      error: error.message
    });
  }
});

module.exports = router;