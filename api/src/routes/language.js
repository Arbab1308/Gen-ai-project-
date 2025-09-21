const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');

// @route   GET /api/language
// @desc    Get language support information
// @access  Public
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🌍 Village Marketplace - Multi-Language Support',
    description: 'Generate AI content in multiple languages to serve diverse artisan communities',
    features: [
      'Multi-language AI content generation',
      'Cultural context preservation in native languages',
      'Language-specific prompts and responses',
      'Regional dialect support'
    ],
    supportedLanguages: aiService.getSupportedLanguages(),
    usage: {
      'Any AI endpoint': 'Add "language" parameter with supported language key',
      'Example': 'POST /api/ai/generate/product-description with {"language": "hindi", ...otherData}'
    },
    examples: {
      english: 'Default language, no parameter needed',
      hindi: 'Use "language": "hindi" in request body',
      gujarati: 'Use "language": "gujarati" in request body'
    }
  });
});

// @route   GET /api/language/supported
// @desc    Get list of supported languages
// @access  Public
router.get('/supported', (req, res) => {
  try {
    const languages = aiService.getSupportedLanguages();
    
    res.json({
      success: true,
      data: languages,
      count: languages.length,
      message: 'Supported languages retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch supported languages',
      error: error.message
    });
  }
});

// @route   GET /api/language/demo/:lang
// @desc    Generate demo content in specified language
// @access  Public
router.get('/demo/:lang', async (req, res) => {
  try {
    const { lang } = req.params;
    
    // Validate language
    if (!aiService.isLanguageSupported(lang)) {
      return res.status(400).json({
        success: false,
        message: `Language '${lang}' is not supported`,
        supportedLanguages: aiService.getSupportedLanguages()
      });
    }

    // Demo product data
    const demoProduct = {
      name: 'Hand-embroidered Choli',
      artisan: 'Meera Patel',
      craftType: 'Traditional Embroidery',
      materials: ['Silk fabric', 'Metallic threads', 'Mirror work'],
      region: 'Gujarat, India',
      culturalSignificance: 'Traditional Gujarati mirror work embroidery passed down through generations'
    };

    // Demo artisan data
    const demoArtisan = {
      name: 'Meera Patel',
      craft: 'Mirror Work Embroidery',
      yearsOfExperience: 20,
      location: 'Ahmedabad, Gujarat',
      techniques: ['Abhla Bharat', 'Shisha work', 'Rabari embroidery'],
      culturalBackground: 'Ahir community traditional embroiderer'
    };

    // Generate content in specified language
    const [productDescription, artisanBio, socialMediaPost] = await Promise.all([
      aiService.generateProductDescription(demoProduct, { language: lang }),
      aiService.generateArtisanBio(demoArtisan, { language: lang }),
      aiService.generateSocialMediaContent(demoProduct, 'instagram', { language: lang })
    ]);

    // Language-specific messages
    const languageMessages = {
      english: {
        title: '🎨 Multi-Language AI Demo - English',
        subtitle: 'AI-powered content generation for traditional artisans'
      },
      hindi: {
        title: '🎨 बहु-भाषा AI डेमो - हिंदी',
        subtitle: 'पारंपरिक कारीगरों के लिए AI-संचालित सामग्री निर्माण'
      },
      gujarati: {
        title: '🎨 બહુ-ભાષા AI ડેમો - ગુજરાતી',
        subtitle: 'પરંપરાગત કારીગરો માટે AI-સંચાલિત સામગ્રી નિર્માણ'
      }
    };

    const langMsg = languageMessages[lang] || languageMessages.english;

    res.json({
      success: true,
      message: langMsg.title,
      subtitle: langMsg.subtitle,
      language: aiService.getSupportedLanguages().find(l => l.key === lang),
      timestamp: new Date().toISOString(),
      demo: {
        productDescription: productDescription.success ? productDescription.content : 'Demo content unavailable',
        artisanBiography: artisanBio.success ? artisanBio.content : 'Demo content unavailable',
        socialMediaPost: socialMediaPost.success ? socialMediaPost.content : 'Demo content unavailable'
      },
      demoData: {
        product: demoProduct,
        artisan: demoArtisan
      },
      capabilities: [
        `AI content generation in ${aiService.getSupportedLanguages().find(l => l.key === lang)?.name}`,
        'Cultural context preservation',
        'Traditional craft storytelling',
        'Social media content creation',
        'Product description writing',
        'Artisan biography generation'
      ],
      note: `This content is generated in real-time using AI in ${aiService.getSupportedLanguages().find(l => l.key === lang)?.name} to help traditional artisans communicate effectively with their local communities.`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Language demo generation failed',
      error: error.message
    });
  }
});

// @route   POST /api/language/test
// @desc    Test content generation in specified language
// @access  Public
router.post('/test', async (req, res) => {
  try {
    const { 
      prompt, 
      language = 'english',
      contentType = 'custom',
      options = {}
    } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        message: 'Prompt is required for language testing'
      });
    }

    if (!aiService.isLanguageSupported(language)) {
      return res.status(400).json({
        success: false,
        message: `Language '${language}' is not supported`,
        supportedLanguages: aiService.getSupportedLanguages()
      });
    }

    // Generate content with language option
    const result = await aiService.generateContent(prompt, {
      ...options,
      language: language
    });

    if (result.success) {
      res.json({
        success: true,
        data: {
          content: result.content,
          language: result.language,
          prompt: prompt,
          contentType: contentType,
          usage: result.usage
        },
        message: `Content generated successfully in ${result.language}`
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
      message: 'Language test failed',
      error: error.message
    });
  }
});

module.exports = router;