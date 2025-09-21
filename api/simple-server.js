/**
 * Simple Working Server for Village Marketplace Demo
 * Minimal server that focuses on AI functionality
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const https = require('https');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// OpenRouter configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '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';
const MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-pro-1.5';

// AI generation function
async function generateWithOpenRouter(prompt, options = {}) {
  const { temperature = 0.7, maxTokens = 500 } = options;
  
  const postData = JSON.stringify({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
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
    message: 'Welcome to Village Marketplace AI Demo',
    version: '2.0.0',
    status: 'ready',
    features: [
      'AI Product Descriptions',
      'Artisan Story Generation',
      'Social Media Content',
      'Cultural Heritage Preservation'
    ],
    endpoints: {
      health: '/health',
      productDescription: '/generate/product',
      artisanStory: '/generate/artisan',
      socialMedia: '/generate/social',
      demo: '/demo'
    },
    apiKey: OPENROUTER_API_KEY ? 'configured' : 'missing',
    model: MODEL
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Village Marketplace AI',
    timestamp: new Date().toISOString(),
    openRouter: {
      configured: !!OPENROUTER_API_KEY,
      model: MODEL
    },
    uptime: process.uptime()
  });
});

app.post('/generate/product', async (req, res) => {
  try {
    const { title, artisan, category, materials = [], techniques = [] } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Product title is required'
      });
    }

    const prompt = `Write a compelling product description for a ${category || 'handcrafted item'} called "${title}" made by artisan ${artisan || 'a skilled craftsperson'}. The item is made using ${materials.join(', ') || 'traditional materials'} and techniques like ${techniques.join(', ') || 'traditional crafting methods'}. Focus on the cultural heritage, craftsmanship, and emotional appeal. Make it engaging for customers who value authentic, sustainable products.`;

    console.log('Generating product description...');
    const description = await generateWithOpenRouter(prompt, { maxTokens: 300 });

    res.json({
      success: true,
      data: {
        title,
        artisan,
        category,
        description,
        generatedAt: new Date().toISOString()
      },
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

app.post('/generate/artisan', async (req, res) => {
  try {
    const { name, specialty, location, experience = 10, background } = req.body;
    
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Artisan name is required'
      });
    }

    const prompt = `Write an inspiring story about ${name}, a ${specialty || 'traditional'} artisan from ${location || 'their village'}. They have ${experience} years of experience. ${background || 'They learned their craft from family traditions.'}. Focus on their dedication to preserving cultural heritage through their craft. Make it personal, authentic, and highlight the cultural significance of their work.`;

    console.log('Generating artisan story...');
    const story = await generateWithOpenRouter(prompt, { maxTokens: 400 });

    res.json({
      success: true,
      data: {
        name,
        specialty,
        location,
        experience,
        story,
        generatedAt: new Date().toISOString()
      },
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

app.post('/generate/social', async (req, res) => {
  try {
    const { platform = 'instagram', title, artisan, description } = req.body;
    
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Product title is required'
      });
    }

    let prompt;
    switch (platform.toLowerCase()) {
      case 'instagram':
        prompt = `Create an engaging Instagram post for "${title}" by artisan ${artisan}. Include emojis, relevant hashtags, and focus on the handmade aspect and cultural heritage. Keep it visually appealing and authentic.`;
        break;
      case 'facebook':
        prompt = `Write a Facebook post about "${title}" crafted by ${artisan}. Tell the story behind the product, emphasize the craftsmanship and cultural significance. Make it shareable and emotionally resonant.`;
        break;
      case 'twitter':
        prompt = `Create a Twitter thread (2-3 tweets) about "${title}" by ${artisan}. Highlight the craftsmanship and cultural heritage. Use relevant hashtags and keep it concise.`;
        break;
      default:
        prompt = `Create social media content for "${title}" by ${artisan}. Focus on the handmade craftsmanship and cultural heritage.`;
    }

    console.log(`Generating ${platform} content...`);
    const content = await generateWithOpenRouter(prompt, { maxTokens: 250 });

    res.json({
      success: true,
      data: {
        platform,
        title,
        artisan,
        content,
        generatedAt: new Date().toISOString()
      },
      message: `${platform} content generated successfully`
    });

  } catch (error) {
    console.error('Error generating social content:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to generate social content',
      error: error.message
    });
  }
});

app.get('/demo', async (req, res) => {
  try {
    console.log('Running live demo...');
    
    // Generate a product description
    const demoProduct = {
      title: 'Handwoven Bamboo Basket',
      artisan: 'Maria Santos',
      category: 'Home Decor',
      materials: ['bamboo', 'natural dye', 'cotton thread'],
      techniques: ['weaving', 'natural dyeing']
    };

    const prompt = `Write a compelling product description for a handcrafted bamboo basket called "${demoProduct.title}" made by Filipino artisan ${demoProduct.artisan}. Focus on the cultural heritage, traditional craftsmanship, and sustainable materials. Make it engaging for customers who value authentic, handmade products.`;

    const description = await generateWithOpenRouter(prompt);

    res.json({
      success: true,
      demo: true,
      data: {
        product: demoProduct,
        generatedDescription: description,
        generatedAt: new Date().toISOString(),
        model: MODEL,
        message: 'Live AI generation demo - This content was created in real-time!'
      },
      hackathonReady: true
    });

  } catch (error) {
    console.error('Demo error:', error.message);
    res.json({
      success: false,
      demo: true,
      fallback: {
        product: 'Handwoven Bamboo Basket by Maria Santos',
        description: 'A beautiful handcrafted bamboo basket that showcases traditional Filipino weaving techniques. Each piece tells a story of cultural heritage and sustainable craftsmanship.',
        note: 'This is fallback content - AI generation temporarily unavailable'
      },
      error: error.message
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /demo',
      'POST /generate/product',
      'POST /generate/artisan', 
      'POST /generate/social'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`\n🎨 Village Marketplace AI Server v2.0`);
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`🤖 OpenRouter API: ${OPENROUTER_API_KEY ? 'Configured ✅' : 'Missing ❌'}`);
  console.log(`🎯 Model: ${MODEL}`);
  console.log(`\n📋 Endpoints:`);
  console.log(`   GET  /          - Welcome & API info`);
  console.log(`   GET  /health    - Health check`);
  console.log(`   GET  /demo      - Live AI demo`);
  console.log(`   POST /generate/product - Generate product descriptions`);
  console.log(`   POST /generate/artisan - Generate artisan stories`);
  console.log(`   POST /generate/social  - Generate social media content`);
  console.log(`\n🎯 Quick test: http://localhost:${port}/demo`);
  console.log(`🎉 Ready for hackathon demo!`);
});

module.exports = app;