const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Redis = require('ioredis');
const axios = require('axios');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5003;

// Initialize Redis
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Middleware
app.use(helmet());
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Hugging Face API configuration
const HF_API_KEY = process.env.HF_API_KEY;
const HF_MODEL_TEXT = process.env.HF_MODEL_TEXT || 'google/flan-t5-small';
const HF_BASE_URL = 'https://api-inference.huggingface.co/models';

/**
 * Generate a cache key for requests
 */
function generateCacheKey(data) {
  const hash = crypto.createHash('md5');
  hash.update(JSON.stringify(data));
  return `gen:${hash.digest('hex')}`;
}

/**
 * Call Hugging Face Inference API
 */
async function callHuggingFaceAPI(model, input) {
  if (!HF_API_KEY || HF_API_KEY === 'your_huggingface_api_key_here') {
    throw new Error('Hugging Face API key not configured');
  }

  try {
    const response = await axios.post(
      `${HF_BASE_URL}/${model}`,
      { inputs: input },
      {
        headers: {
          'Authorization': `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000, // 30 seconds
      }
    );

    return response.data;
  } catch (error) {
    console.error('Hugging Face API error:', error.message);
    throw error;
  }
}

/**
 * Fallback text generation (simple rule-based)
 */
function generateFallbackStory(artisanInput, imageDescription = '') {
  const templates = [
    `Meet ${artisanInput.name || 'our talented artisan'}, a skilled craftsperson who creates beautiful handmade items with passion and dedication. ${imageDescription ? `This ${imageDescription.toLowerCase()} showcases their exceptional attention to detail and artistic vision.` : 'Their work reflects years of experience and commitment to quality craftsmanship.'} Each piece tells a unique story and represents the rich cultural heritage of local artisans.`,
    
    `Discover the artistry of ${artisanInput.name || 'a master craftsperson'} who brings traditional techniques to life in every creation. ${imageDescription ? `This stunning ${imageDescription.toLowerCase()} demonstrates their mastery of form and function.` : 'Their dedication to preserving ancient crafting methods while adding modern touches makes each piece special.'} Supporting local artisans like this helps preserve cultural traditions for future generations.`,
    
    `${artisanInput.name || 'Our featured artisan'} creates extraordinary handcrafted pieces that blend tradition with contemporary style. ${imageDescription ? `This beautiful ${imageDescription.toLowerCase()} exemplifies their artistic vision and technical skill.` : 'Each item is carefully crafted using time-honored techniques passed down through generations.'} When you purchase from local artisans, you're not just buying a product – you're investing in a community and supporting sustainable, ethical craftsmanship.`
  ];

  const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
  return randomTemplate;
}

/**
 * Extract key information from image URL (mock implementation)
 */
function extractImageInfo(imageUrl) {
  // This is a simple mock - in production, you might use image recognition
  const filename = imageUrl.split('/').pop().toLowerCase();
  
  if (filename.includes('pottery') || filename.includes('ceramic')) {
    return 'ceramic pottery piece';
  } else if (filename.includes('textile') || filename.includes('fabric')) {
    return 'textile creation';
  } else if (filename.includes('jewelry') || filename.includes('ring') || filename.includes('necklace')) {
    return 'jewelry piece';
  } else if (filename.includes('wood') || filename.includes('carving')) {
    return 'wooden craft';
  } else {
    return 'handcrafted item';
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'gen-service',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Generate story endpoint
app.post('/gen/story', async (req, res) => {
  try {
    const { image_url, artisan_input } = req.body;

    if (!artisan_input) {
      return res.status(400).json({
        error: 'artisan_input is required'
      });
    }

    // Generate cache key
    const cacheKey = generateCacheKey({ image_url, artisan_input });

    // Check cache first
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        console.log('Returning cached result');
        return res.json({
          status: 'success',
          story: JSON.parse(cached),
          cached: true,
          timestamp: new Date().toISOString()
        });
      }
    } catch (cacheError) {
      console.error('Cache read error:', cacheError);
    }

    let generatedStory;
    let generationMethod = 'fallback';

    // Extract image information if URL provided
    const imageDescription = image_url ? extractImageInfo(image_url) : '';

    // Try Hugging Face API first
    if (HF_API_KEY && HF_API_KEY !== 'your_huggingface_api_key_here') {
      try {
        const prompt = `Create an engaging product story for a handmade item. Artisan details: ${JSON.stringify(artisan_input)}. ${imageDescription ? `The item is a ${imageDescription}.` : ''} Write a compelling story about this artisan and their craft that would appeal to customers interested in authentic, handmade products.`;

        const hfResponse = await callHuggingFaceAPI(HF_MODEL_TEXT, prompt);
        
        if (hfResponse && hfResponse.length > 0 && hfResponse[0].generated_text) {
          generatedStory = hfResponse[0].generated_text.trim();
          generationMethod = 'huggingface';
          console.log('Generated story using Hugging Face API');
        } else {
          throw new Error('Invalid response from Hugging Face API');
        }
      } catch (hfError) {
        console.error('Hugging Face API failed, using fallback:', hfError.message);
        generatedStory = generateFallbackStory(artisan_input, imageDescription);
      }
    } else {
      console.log('Using fallback generation (no HF API key)');
      generatedStory = generateFallbackStory(artisan_input, imageDescription);
    }

    const result = {
      story: generatedStory,
      method: generationMethod,
      artisan: artisan_input.name || 'Unknown Artisan',
      timestamp: new Date().toISOString()
    };

    // Cache the result for 1 hour
    try {
      await redis.setex(cacheKey, 3600, JSON.stringify(result.story));
    } catch (cacheError) {
      console.error('Cache write error:', cacheError);
    }

    res.json({
      status: 'success',
      ...result,
      cached: false
    });

  } catch (error) {
    console.error('Story generation error:', error);
    res.status(500).json({
      error: 'Failed to generate story',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Generate product caption endpoint
app.post('/gen/caption', async (req, res) => {
  try {
    const { image_url, product_details } = req.body;

    if (!product_details) {
      return res.status(400).json({
        error: 'product_details is required'
      });
    }

    const cacheKey = generateCacheKey({ image_url, product_details, type: 'caption' });

    // Check cache
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return res.json({
          status: 'success',
          caption: JSON.parse(cached),
          cached: true
        });
      }
    } catch (cacheError) {
      console.error('Cache read error:', cacheError);
    }

    const imageInfo = image_url ? extractImageInfo(image_url) : 'handmade item';
    
    // Simple caption generation
    const caption = `Beautiful ${imageInfo} crafted with care. ${product_details.description || 'Handmade with attention to detail and quality materials.'} #handmade #artisan #localcraft`;

    // Cache for 30 minutes
    try {
      await redis.setex(cacheKey, 1800, JSON.stringify(caption));
    } catch (cacheError) {
      console.error('Cache write error:', cacheError);
    }

    res.json({
      status: 'success',
      caption: caption,
      cached: false,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Caption generation error:', error);
    res.status(500).json({
      error: 'Failed to generate caption',
      message: error.message
    });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Gen service running on port ${PORT}`);
  console.log(`Hugging Face API: ${HF_API_KEY ? 'Configured' : 'Not configured (using fallback)'}`);
  console.log(`Model: ${HF_MODEL_TEXT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  redis.disconnect();
  process.exit(0);
});