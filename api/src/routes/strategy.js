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

// @route   GET /api/strategy
// @desc    Get available strategy generation tools
// @access  Public
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: '📈 Village Marketplace Strategy Generation Tools',
    description: 'AI-powered business strategies and marketplace guidance for traditional artisans',
    endpoints: {
      'POST /api/strategy/marketplace-plan': 'Generate strategy for specific marketplace',
      'POST /api/strategy/business-plan': 'Create comprehensive business plan',
      'POST /api/strategy/marketplace-comparison': 'Compare different online platforms',
      'POST /api/strategy/seller-guide': 'Step-by-step seller onboarding guide',
      'POST /api/strategy/marketing-calendar': 'Generate marketing calendar and content plan',
      'GET /api/strategy/marketplaces': 'List supported marketplaces',
      'GET /api/strategy/demo': 'View strategy generation demo'
    },
    supportedMarketplaces: [
      'Etsy',
      'Amazon Handmade', 
      'Shopify',
      'Facebook/Instagram Shopping',
      'Local/Regional Marketplaces'
    ],
    features: [
      'Marketplace-specific strategies',
      'Step-by-step onboarding guides',
      'Marketing calendar generation',
      'Business plan creation',
      'Platform comparison analysis',
      'Cultural heritage preservation focus'
    ]
  });
});

// @route   POST /api/strategy/marketplace-plan
// @desc    Generate marketplace-specific selling strategy
// @access  Public
router.post('/marketplace-plan', [
  body('artisan.name').notEmpty().withMessage('Artisan name is required'),
  body('artisan.craft').notEmpty().withMessage('Craft type is required'),
  body('targetMarketplace').notEmpty().withMessage('Target marketplace is required'),
  body('artisan.yearsOfExperience').optional().isNumeric()
], handleValidationErrors, async (req, res) => {
  try {
    const { artisan, targetMarketplace } = req.body;
    const result = await aiService.generateMarketplaceStrategy(artisan, targetMarketplace);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          strategy: result.content,
          marketplace: targetMarketplace,
          artisan: artisan.name,
          usage: result.usage
        },
        message: `${targetMarketplace} selling strategy generated successfully`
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
      message: 'Failed to generate marketplace strategy',
      error: error.message
    });
  }
});

// @route   POST /api/strategy/business-plan
// @desc    Generate comprehensive business plan
// @access  Public
router.post('/business-plan', [
  body('artisan.name').notEmpty().withMessage('Artisan name is required'),
  body('artisan.craft').notEmpty().withMessage('Craft type is required'),
  body('artisan.location').optional(),
  body('artisan.yearsOfExperience').optional().isNumeric()
], handleValidationErrors, async (req, res) => {
  try {
    const { artisan } = req.body;
    const result = await aiService.generateBusinessPlan(artisan);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          businessPlan: result.content,
          artisan: artisan.name,
          craft: artisan.craft,
          usage: result.usage
        },
        message: 'Business plan generated successfully'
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
      message: 'Failed to generate business plan',
      error: error.message
    });
  }
});

// @route   POST /api/strategy/marketplace-comparison
// @desc    Compare different online marketplaces
// @access  Public
router.post('/marketplace-comparison', [
  body('artisan.craft').notEmpty().withMessage('Craft type is required'),
  body('artisan.experienceLevel').optional(),
  body('artisan.techComfort').optional(),
  body('artisan.budget').optional()
], handleValidationErrors, async (req, res) => {
  try {
    const { artisan } = req.body;
    const result = await aiService.generateMarketplaceComparison(artisan);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          comparison: result.content,
          craft: artisan.craft,
          usage: result.usage
        },
        message: 'Marketplace comparison generated successfully'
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
      message: 'Failed to generate marketplace comparison',
      error: error.message
    });
  }
});

// @route   POST /api/strategy/seller-guide
// @desc    Generate step-by-step seller onboarding guide
// @access  Public
router.post('/seller-guide', [
  body('marketplace').notEmpty().withMessage('Marketplace is required'),
  body('artisan.name').notEmpty().withMessage('Artisan name is required'),
  body('artisan.craft').notEmpty().withMessage('Craft type is required'),
  body('artisan.techExperience').optional()
], handleValidationErrors, async (req, res) => {
  try {
    const { marketplace, artisan } = req.body;
    const result = await aiService.generateSellerOnboardingGuide(marketplace, artisan);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          guide: result.content,
          marketplace,
          artisan: artisan.name,
          usage: result.usage
        },
        message: `${marketplace} seller guide generated successfully`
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
      message: 'Failed to generate seller guide',
      error: error.message
    });
  }
});

// @route   POST /api/strategy/marketing-calendar
// @desc    Generate marketing calendar and content plan
// @access  Public
router.post('/marketing-calendar', [
  body('artisan.craft').notEmpty().withMessage('Craft type is required'),
  body('timeframe').optional().isIn(['1month', '3months', '6months', '1year']).withMessage('Invalid timeframe'),
  body('artisan.socialMedia').optional(),
  body('artisan.marketingBudget').optional()
], handleValidationErrors, async (req, res) => {
  try {
    const { artisan, timeframe = '3months' } = req.body;
    const result = await aiService.generateMarketingCalendar(artisan, timeframe);
    
    if (result.success) {
      res.json({
        success: true,
        data: {
          marketingCalendar: result.content,
          timeframe,
          craft: artisan.craft,
          usage: result.usage
        },
        message: `${timeframe} marketing calendar generated successfully`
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
      message: 'Failed to generate marketing calendar',
      error: error.message
    });
  }
});

// @route   GET /api/strategy/marketplaces
// @desc    Get list of supported marketplaces with details
// @access  Public
router.get('/marketplaces', (req, res) => {
  const marketplaces = [
    {
      name: 'Etsy',
      description: 'World\'s leading marketplace for handmade and vintage items',
      bestFor: 'Unique, handcrafted items with strong storytelling',
      audience: 'Creative consumers seeking authentic, one-of-a-kind pieces',
      fees: '6.5% transaction fee + payment processing fees',
      pros: [
        'Built-in audience for handmade items',
        'Strong search and discovery',
        'Community of craft enthusiasts',
        'Marketing tools included'
      ],
      cons: [
        'High competition',
        'Platform dependency',
        'Limited customization'
      ],
      requirements: [
        'Items must be handmade, vintage (20+ years), or craft supplies',
        'High-quality product photos',
        'Compelling product descriptions'
      ]
    },
    {
      name: 'Amazon Handmade',
      description: 'Amazon\'s dedicated section for handcrafted products',
      bestFor: 'Artisans wanting access to Amazon\'s massive customer base',
      audience: 'General consumers with Prime shipping expectations',
      fees: '15% referral fee (no monthly fee)',
      pros: [
        'Massive customer reach',
        'Prime shipping benefits',
        'Amazon\'s logistics network',
        'Built-in trust and credibility'
      ],
      cons: [
        'Higher competition',
        'Strict quality standards',
        'Less focus on artisan story'
      ],
      requirements: [
        'Professional product images',
        'Consistent inventory',
        'Fast shipping capabilities'
      ]
    },
    {
      name: 'Shopify',
      description: 'Create your own branded online store',
      bestFor: 'Artisans wanting full control over their brand and customer experience',
      audience: 'Direct customers, full control over targeting',
      fees: '$29/month + 2.9% transaction fees',
      pros: [
        'Complete brand control',
        'Own your customer data',
        'Unlimited customization',
        'Professional appearance'
      ],
      cons: [
        'Requires marketing efforts',
        'Monthly subscription cost',
        'Technical learning curve'
      ],
      requirements: [
        'Domain name',
        'Brand assets (logo, colors)',
        'Marketing strategy'
      ]
    },
    {
      name: 'Facebook/Instagram Shopping',
      description: 'Sell directly through social media platforms',
      bestFor: 'Visual products with strong social media presence',
      audience: 'Social media users, visual discovery shoppers',
      fees: '5% selling fee for on-site checkout',
      pros: [
        'Visual discovery',
        'Social proof through likes/shares',
        'Integrated with social content',
        'Mobile-first experience'
      ],
      cons: [
        'Platform policy changes',
        'Limited customization',
        'Requires active social presence'
      ],
      requirements: [
        'Business page/account',
        'High-quality visual content',
        'Compliance with commerce policies'
      ]
    },
    {
      name: 'Local/Regional Marketplaces',
      description: 'Regional platforms focusing on local artisans',
      bestFor: 'Artisans wanting to support local economy and reduce shipping',
      audience: 'Local customers seeking authentic regional crafts',
      fees: 'Varies by platform',
      pros: [
        'Support local community',
        'Lower shipping costs',
        'Cultural connection',
        'Less global competition'
      ],
      cons: [
        'Limited reach',
        'Smaller customer base',
        'Platform may have fewer features'
      ],
      requirements: [
        'Local/regional presence',
        'Community involvement',
        'Cultural authenticity'
      ]
    }
  ];

  res.json({
    success: true,
    data: marketplaces,
    count: marketplaces.length,
    message: 'Supported marketplaces retrieved successfully'
  });
});

// @route   GET /api/strategy/demo
// @desc    Generate demo strategy content
// @access  Public
router.get('/demo', async (req, res) => {
  try {
    // Demo artisan profile
    const demoArtisan = {
      name: 'Priya Sharma',
      craft: 'Block Printing and Natural Dyeing',
      yearsOfExperience: 15,
      location: 'Jaipur, India',
      specializations: ['Bagru printing', 'Indigo dyeing', 'Organic textiles'],
      experienceLevel: 'Intermediate',
      techComfort: 'Moderate',
      budget: 'Limited startup budget',
      timeAvailability: 'Part-time',
      targetMarket: 'Conscious consumers seeking sustainable fashion'
    };

    // Generate multiple strategy types in parallel
    const [marketplaceStrategy, businessPlan, marketplaceComparison, marketingCalendar] = await Promise.all([
      aiService.generateMarketplaceStrategy(demoArtisan, 'Etsy'),
      aiService.generateBusinessPlan(demoArtisan),
      aiService.generateMarketplaceComparison(demoArtisan),
      aiService.generateMarketingCalendar(demoArtisan, '3months')
    ]);

    res.json({
      success: true,
      message: '📈 Village Marketplace Strategy Demo - Live AI Generation',
      timestamp: new Date().toISOString(),
      demoArtisan: {
        name: demoArtisan.name,
        craft: demoArtisan.craft,
        experience: `${demoArtisan.yearsOfExperience} years`,
        location: demoArtisan.location
      },
      strategies: {
        etsyMarketplaceStrategy: marketplaceStrategy.success ? marketplaceStrategy.content : 'Demo content unavailable',
        businessPlan: businessPlan.success ? businessPlan.content : 'Demo content unavailable',
        marketplaceComparison: marketplaceComparison.success ? marketplaceComparison.content : 'Demo content unavailable',
        marketingCalendar: marketingCalendar.success ? marketingCalendar.content : 'Demo content unavailable'
      },
      capabilities: [
        'Marketplace-specific selling strategies',
        'Comprehensive business planning',
        'Platform comparison and recommendations',
        'Step-by-step seller onboarding guides',
        'Marketing calendar and content planning',
        'Cultural heritage preservation focus',
        'Beginner-friendly guidance'
      ],
      note: 'These strategies are generated in real-time using AI to help traditional artisans succeed in online marketplaces while preserving their cultural heritage.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Strategy demo generation failed',
      error: error.message
    });
  }
});

module.exports = router;