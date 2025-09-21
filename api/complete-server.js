/**
 * Complete Village Marketplace Server
 * Provides all endpoints expected by the frontend
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Simple logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// OpenRouter configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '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';
const MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-pro-1.5';

// Supported languages
const supportedLanguages = [
  { key: 'english', name: 'English', code: 'en' },
  { key: 'spanish', name: 'Spanish', code: 'es' },
  { key: 'hindi', name: 'Hindi', code: 'hi' },
  { key: 'bengali', name: 'Bengali', code: 'bn' },
  { key: 'tamil', name: 'Tamil', code: 'ta' },
  { key: 'portuguese', name: 'Portuguese', code: 'pt' },
  { key: 'mandarin', name: 'Mandarin', code: 'zh' },
  { key: 'french', name: 'French', code: 'fr' },
  { key: 'arabic', name: 'Arabic', code: 'ar' },
  { key: 'swahili', name: 'Swahili', code: 'sw' }
];

// AI generation function
async function generateWithOpenRouter(prompt, options = {}) {
  const { temperature = 0.7, maxTokens = 800, language = 'english' } = options;
  
  // Add language instruction to prompt if not English
  let finalPrompt = prompt;
  if (language !== 'english') {
    const langObj = supportedLanguages.find(l => l.key === language);
    if (langObj) {
      finalPrompt = `Please respond in ${langObj.name} (${langObj.code}). ${prompt}`;
    }
  }
  
  const postData = JSON.stringify({
    model: MODEL,
    messages: [{ role: 'user', content: finalPrompt }],
    temperature: temperature,
    max_tokens: maxTokens
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'openrouter.ai',
      port: 443,
      path: '/api/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://village-marketplace.com',
        'X-Title': 'Village Marketplace AI',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (response.choices && response.choices[0]) {
            resolve(response.choices[0].message.content);
          } else if (response.error) {
            reject(new Error(response.error.message || 'API Error'));
          } else {
            reject(new Error('No response from AI'));
          }
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Village Marketplace API',
    version: '1.0.0',
    status: 'OK',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Village Marketplace API',
    version: '1.0.0'
  });
});

// Languages endpoint
app.get('/api/languages', (req, res) => {
  res.json({
    success: true,
    data: supportedLanguages,
    message: 'Languages retrieved successfully'
  });
});

// AI Content Generation endpoints
app.post('/api/ai/product-description', async (req, res) => {
  try {
    const { productName, artisanName, category, materials = [], techniques = [], options = {} } = req.body;
    
    if (!productName) {
      return res.status(400).json({
        success: false,
        message: 'Product name is required'
      });
    }

    const prompt = `Write a compelling product description for a ${category || 'handcrafted item'} called "${productName}" made by artisan ${artisanName || 'a skilled craftsperson'}. The item is made using ${materials.join(', ') || 'traditional materials'} and techniques like ${techniques.join(', ') || 'traditional crafting methods'}. Focus on the cultural heritage, craftsmanship, and emotional appeal. Make it engaging for customers who value authentic, sustainable products.`;

    const description = await generateWithOpenRouter(prompt, options);

    res.json({
      success: true,
      data: { description },
      message: 'Product description generated successfully'
    });

  } catch (error) {
    console.error('Error generating product description:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate product description',
      error: error.message
    });
  }
});

app.post('/api/ai/artisan-story', async (req, res) => {
  try {
    const { artisanData, options = {} } = req.body;
    
    if (!artisanData?.name) {
      return res.status(400).json({
        success: false,
        message: 'Artisan name is required'
      });
    }

    const { name, craft, yearsOfExperience = 10, location = 'their village' } = artisanData;

    const prompt = `Write an inspiring story about ${name}, a ${craft || 'traditional'} artisan from ${location}. They have ${yearsOfExperience} years of experience. Focus on their dedication to preserving cultural heritage through their craft. Make it personal, authentic, and highlight the cultural significance of their work.`;

    const story = await generateWithOpenRouter(prompt, options);

    res.json({
      success: true,
      data: { story },
      message: 'Artisan story generated successfully'
    });

  } catch (error) {
    console.error('Error generating artisan story:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate artisan story',
      error: error.message
    });
  }
});

app.post('/api/ai/social-media', async (req, res) => {
  try {
    const { productName, platform = 'instagram', artisanName, options = {} } = req.body;
    
    if (!productName) {
      return res.status(400).json({
        success: false,
        message: 'Product name is required'
      });
    }

    const prompt = `Create engaging ${platform} content for the handcrafted product "${productName}" by artisan ${artisanName || 'a skilled craftsperson'}. Include appropriate hashtags, engaging copy, and cultural storytelling elements. Keep it authentic and highlight the artisan's craftsmanship.`;

    const content = await generateWithOpenRouter(prompt, options);

    res.json({
      success: true,
      data: { content, platform },
      message: 'Social media content generated successfully'
    });

  } catch (error) {
    console.error('Error generating social media content:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate social media content',
      error: error.message
    });
  }
});

app.post('/api/ai/marketplace-plan', async (req, res) => {
  try {
    const { artisanData, marketplace, options = {} } = req.body;
    
    if (!artisanData?.name || !marketplace) {
      return res.status(400).json({
        success: false,
        message: 'Artisan data and marketplace are required'
      });
    }

    const { name, craft, yearsOfExperience, location } = artisanData;

    const prompt = `Create a detailed marketplace entry strategy for ${name}, a ${craft} artisan from ${location} with ${yearsOfExperience} years of experience, to successfully sell on ${marketplace}. Include pricing strategy, product photography tips, listing optimization, and marketing approach specific to ${marketplace}. Focus on leveraging their cultural heritage and craftsmanship story.`;

    const strategy = await generateWithOpenRouter(prompt, { ...options, maxTokens: 1000 });

    res.json({
      success: true,
      data: { strategy },
      message: 'Marketplace plan generated successfully'
    });

  } catch (error) {
    console.error('Error generating marketplace plan:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate marketplace plan',
      error: error.message
    });
  }
});

app.post('/api/ai/business-plan', async (req, res) => {
  try {
    const { artisanData, options = {} } = req.body;
    
    if (!artisanData?.name) {
      return res.status(400).json({
        success: false,
        message: 'Artisan data is required'
      });
    }

    const { name, craft, yearsOfExperience, location } = artisanData;

    const prompt = `Create a comprehensive business plan for ${name}, a ${craft} artisan from ${location} with ${yearsOfExperience} years of experience. Include market analysis, target customers, pricing strategy, marketing plan, financial projections, and growth opportunities. Focus on sustainable and culturally authentic business practices.`;

    const strategy = await generateWithOpenRouter(prompt, { ...options, maxTokens: 1200 });

    res.json({
      success: true,
      data: { strategy },
      message: 'Business plan generated successfully'
    });

  } catch (error) {
    console.error('Error generating business plan:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate business plan',
      error: error.message
    });
  }
});

app.post('/api/ai/marketplace-comparison', async (req, res) => {
  try {
    const { artisanData, options = {} } = req.body;
    
    if (!artisanData?.name) {
      return res.status(400).json({
        success: false,
        message: 'Artisan data is required'
      });
    }

    const { name, craft, yearsOfExperience, location } = artisanData;

    const prompt = `Compare major online marketplaces (Etsy, Amazon Handmade, Shopify, Facebook Marketplace, Instagram Shopping) for ${name}, a ${craft} artisan from ${location} with ${yearsOfExperience} years of experience. Analyze pros, cons, fees, audience, and suitability for their specific craft. Provide recommendations on which platforms to prioritize.`;

    const strategy = await generateWithOpenRouter(prompt, { ...options, maxTokens: 1000 });

    res.json({
      success: true,
      data: { strategy },
      message: 'Marketplace comparison generated successfully'
    });

  } catch (error) {
    console.error('Error generating marketplace comparison:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate marketplace comparison',
      error: error.message
    });
  }
});

app.post('/api/ai/seller-guide', async (req, res) => {
  try {
    const { marketplace, artisanData, options = {} } = req.body;
    
    if (!marketplace || !artisanData?.name) {
      return res.status(400).json({
        success: false,
        message: 'Marketplace and artisan data are required'
      });
    }

    const { name, craft, yearsOfExperience, location } = artisanData;

    const prompt = `Create a step-by-step seller onboarding guide for ${name}, a ${craft} artisan from ${location}, to start selling on ${marketplace}. Include account setup, product listing creation, photography guidelines, pricing strategies, and first 30-day action plan. Make it beginner-friendly and specific to their craft.`;

    const strategy = await generateWithOpenRouter(prompt, { ...options, maxTokens: 1000 });

    res.json({
      success: true,
      data: { strategy },
      message: 'Seller guide generated successfully'
    });

  } catch (error) {
    console.error('Error generating seller guide:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate seller guide',
      error: error.message
    });
  }
});

app.post('/api/ai/marketing-calendar', async (req, res) => {
  try {
    const { artisanData, timeframe, options = {} } = req.body;
    
    if (!artisanData?.name || !timeframe) {
      return res.status(400).json({
        success: false,
        message: 'Artisan data and timeframe are required'
      });
    }

    const { name, craft, yearsOfExperience, location } = artisanData;
    const timeframeText = {
      '1month': '1 month',
      '3months': '3 months',
      '6months': '6 months',
      '1year': '1 year'
    }[timeframe] || timeframe;

    const prompt = `Create a detailed ${timeframeText} marketing calendar for ${name}, a ${craft} artisan from ${location}. Include social media posting schedule, seasonal promotions, cultural celebrations to leverage, content themes, and key marketing activities. Focus on authentic storytelling and building customer relationships.`;

    const strategy = await generateWithOpenRouter(prompt, { ...options, maxTokens: 1000 });

    res.json({
      success: true,
      data: { strategy },
      message: 'Marketing calendar generated successfully'
    });

  } catch (error) {
    console.error('Error generating marketing calendar:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate marketing calendar',
      error: error.message
    });
  }
});

app.get('/api/ai/language-demo', async (req, res) => {
  try {
    const { language = 'english' } = req.query;
    
    const langObj = supportedLanguages.find(l => l.key === language);
    if (!langObj) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported language'
      });
    }

    const prompt = `Create a sample product description for a traditional handwoven basket made by Maria, a skilled artisan from the Philippines. Focus on the cultural heritage and craftsmanship.`;

    const demo = await generateWithOpenRouter(prompt, { 
      language,
      maxTokens: 300,
      temperature: 0.8
    });

    res.json({
      success: true,
      message: `Language Demo in ${langObj.name}`,
      subtitle: 'Sample AI-generated content for traditional crafts',
      language: langObj,
      demo: {
        productDescription: demo
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error generating language demo:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate language demo',
      error: error.message
    });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    availableEndpoints: {
      '/': 'API information',
      '/health': 'Health check',
      '/api/auth': 'Authentication endpoints',
      '/api/artisans': 'Artisan management',
      '/api/products': 'Product catalog',
      '/api/ai': 'AI content generation'
    }
  });
});

// Start server
app.listen(port, () => {
  console.log(`\n🎨 Village Marketplace Complete API Server`);
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`🤖 OpenRouter API: ${OPENROUTER_API_KEY ? 'Configured ✅' : 'Not configured ❌'}`);
  console.log(`🎯 Model: ${MODEL}`);
  console.log(`🌍 Supported Languages: ${supportedLanguages.length}`);
  console.log(`\n📋 Frontend-Compatible Endpoints:`);
  console.log(`   GET  /api/languages - Get supported languages`);
  console.log(`   POST /api/ai/product-description - Generate product descriptions`);
  console.log(`   POST /api/ai/artisan-story - Generate artisan stories`);
  console.log(`   POST /api/ai/social-media - Generate social media content`);
  console.log(`   POST /api/ai/marketplace-plan - Generate marketplace strategies`);
  console.log(`   POST /api/ai/business-plan - Generate business plans`);
  console.log(`   POST /api/ai/marketplace-comparison - Compare marketplaces`);
  console.log(`   POST /api/ai/seller-guide - Generate seller guides`);
  console.log(`   POST /api/ai/marketing-calendar - Generate marketing calendars`);
  console.log(`   GET  /api/ai/language-demo - Language demonstration`);
  console.log(`\n🎉 Ready for frontend integration!`);
});

module.exports = app;