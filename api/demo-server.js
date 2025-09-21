/**
 * Village Marketplace Demo Server
 * Simple Express server to demonstrate AI Story Generation features
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Simple logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'Village Marketplace Demo',
    timestamp: new Date().toISOString(),
    openRouterConfigured: !!process.env.OPENROUTER_API_KEY
  });
});

// AI Story routes
const aiStoryRoutes = require('./src/routes/ai-story');
app.use('/api/ai-story', aiStoryRoutes);

// Basic demo endpoints
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Village Marketplace AI Demo',
    version: '1.0.0',
    features: [
      'AI Product Descriptions',
      'Artisan Story Generation',
      'Social Media Content',
      'Marketing Copy Generation',
      'Cultural Heritage Preservation'
    ],
    endpoints: {
      health: '/health',
      aiStory: '/api/ai-story/*'
    },
    documentation: 'See QUICKSTART.md for API usage examples'
  });
});

// Demo data endpoint
app.get('/demo/data', (req, res) => {
  res.json({
    sampleProduct: {
      id: 'demo-001',
      title: 'Handwoven Bamboo Basket',
      category: 'Home Decor',
      artisan: 'Maria Santos',
      materials: ['bamboo', 'natural dye', 'cotton thread'],
      techniques: ['weaving', 'natural dyeing'],
      location: 'Bohol, Philippines',
      price: 45.00
    },
    sampleArtisan: {
      id: 'artisan-001',
      name: 'Maria Santos',
      specialty: 'Bamboo Weaving',
      location: 'Bohol, Philippines',
      experience: 25,
      techniques: ['traditional weaving', 'natural dyeing', 'bamboo preparation'],
      culturalBackground: 'Filipino indigenous crafts tradition'
    }
  });
});

// Demo endpoint to test AI generation
app.post('/demo/test', async (req, res) => {
  try {
    const { type = 'product', data } = req.body;
    
    if (type === 'product' && data) {
      // Import the AI service
      const aiStoryService = require('./src/services/aiStoryService');
      
      const story = await aiStoryService.generateProductStory(data, {
        includeDescription: true,
        includeSocialMedia: false,
        includeSEO: false,
        tone: 'engaging',
        length: 'medium'
      });
      
      res.json({
        success: true,
        type: 'product-story',
        data: story,
        message: 'AI story generated successfully'
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Please provide valid data for AI generation'
      });
    }
  } catch (error) {
    console.error('Demo test error:', error.message);
    res.status(500).json({
      success: false,
      message: 'AI generation failed',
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
    message: 'Route not found',
    availableRoutes: [
      'GET /',
      'GET /health',
      'GET /demo/data',
      'POST /demo/test',
      'POST /api/ai-story/product',
      'POST /api/ai-story/artisan',
      'POST /api/ai-story/marketing',
      'GET /api/ai-story/health'
    ]
  });
});

// Start server
app.listen(port, () => {
  console.log(`\n🎨 Village Marketplace AI Demo Server`);
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`🤖 OpenRouter API: ${process.env.OPENROUTER_API_KEY ? 'Configured ✅' : 'Not configured ❌'}`);
  console.log(`🎯 Model: ${process.env.OPENROUTER_MODEL || 'google/gemini-pro-1.5'}`);
  console.log(`\n📋 Available endpoints:`);
  console.log(`   GET  / - Welcome & documentation`);
  console.log(`   GET  /health - Server health check`);
  console.log(`   GET  /demo/data - Sample data for testing`);
  console.log(`   POST /demo/test - Quick AI generation test`);
  console.log(`   POST /api/ai-story/* - Full AI Story API`);
  console.log(`\n🧪 Test your integration:`);
  console.log(`   curl http://localhost:${port}/health`);
  console.log(`   curl http://localhost:${port}/demo/data`);
  console.log(`\n📖 See QUICKSTART.md for detailed API usage examples`);
  console.log(`\n🎉 Ready for your hackathon demo!`);
});

module.exports = app;