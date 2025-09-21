#!/usr/bin/env node

/**
 * Quick Test Script for OpenRouter API Integration
 * 
 * This script tests your OpenRouter API key and the integration
 */

// Load environment from root directory
require('dotenv').config();

// Import axios from API node_modules
const axiosPath = './api/node_modules/axios/lib/axios.js';
const axios = require(axiosPath);

async function testOpenRouterAPI() {
  console.log('🧪 Testing OpenRouter API Integration');
  console.log('=====================================\n');

  try {
    
    console.log('1. Checking configuration...');
    console.log('✅ OpenRouter API Key:', process.env.OPENROUTER_API_KEY ? 'Present' : 'Missing');
    console.log('✅ OpenRouter Model:', process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-exp');
    console.log('');

    console.log('2. Testing service health...');
    const health = await googleCloudAI.checkHealth();
    console.log('Service Status:', health.status);
    console.log('OpenRouter API:', health.capabilities.openRouterAPI ? '✅ Working' : '❌ Failed');
    
    if (health.warnings && health.warnings.length > 0) {
      console.log('Warnings:');
      health.warnings.forEach(warning => console.log('  ⚠️ ', warning));
    }
    console.log('');

    console.log('3. Testing product description generation...');
    
    const testProduct = {
      id: 'test-001',
      title: 'Handwoven Bamboo Basket',
      category: 'Home Decor',
      artisan: 'Maria Santos',
      materials: ['bamboo', 'natural dye', 'cotton thread'],
      techniques: ['weaving', 'natural dyeing']
    };
    
    console.log('Generating description for:', testProduct.title);
    
    const description = await googleCloudAI.generateProductDescription(testProduct, {
      tone: 'engaging',
      length: 'medium'
    });
    
    console.log('\n📝 Generated Description:');
    console.log('========================');
    console.log(description);
    console.log('\n✅ Product description generation successful!');
    
    console.log('\n4. Testing social media content generation...');
    
    const instagramPost = await googleCloudAI.generateSocialMediaContent(
      testProduct, 
      'instagram', 
      { tone: 'engaging' }
    );
    
    console.log('\n📱 Generated Instagram Post:');
    console.log('============================');
    console.log(instagramPost);
    console.log('\n✅ Social media content generation successful!');
    
    console.log('\n5. Testing artisan story generation...');
    
    const testArtisan = {
      id: 'artisan-001',
      name: 'Maria Santos',
      specialty: 'Bamboo Weaving',
      location: 'Philippines',
      experience: 25,
      techniques: ['traditional weaving', 'natural dyeing'],
      culturalBackground: 'Filipino indigenous crafts'
    };
    
    const artisanStory = await googleCloudAI.generateArtisanStory(testArtisan, {
      tone: 'inspiring',
      length: 'medium'
    });
    
    console.log('\n👤 Generated Artisan Story:');
    console.log('===========================');
    console.log(artisanStory);
    console.log('\n✅ Artisan story generation successful!');
    
    console.log('\n🎉 ALL TESTS PASSED!');
    console.log('\nYour OpenRouter integration is working perfectly!');
    console.log('You can now:');
    console.log('1. Start your server: npm run dev (from the api directory)');
    console.log('2. Test the API endpoints');
    console.log('3. Use the AI features in your frontend');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    
    if (error.response) {
      console.error('API Response Status:', error.response.status);
      console.error('API Response Data:', JSON.stringify(error.response.data, null, 2));
    }
    
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check your OpenRouter API key is correct');
    console.log('2. Ensure you have credits/quota on your OpenRouter account');
    console.log('3. Verify network connectivity');
    console.log('4. Check the OpenRouter service status');
    
    process.exit(1);
  }
}

// Test specific functionality
async function testBasicAPI() {
  console.log('🔥 Testing Basic OpenRouter API Call');
  console.log('====================================\n');
  
  const axios = require('axios');
  
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'google/gemini-2.0-flash-exp',
        messages: [
          {
            role: 'user',
            content: 'Hello! Can you help me write a short product description for a handmade bamboo basket?'
          }
        ],
        temperature: 0.7,
        max_tokens: 200
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://village-marketplace.com',
          'X-Title': 'Village Marketplace AI Test'
        },
        timeout: 10000
      }
    );
    
    console.log('✅ API call successful!');
    console.log('Model used:', response.data.model);
    console.log('Usage:', response.data.usage);
    console.log('\nResponse:');
    console.log('=========');
    console.log(response.data.choices[0].message.content);
    
  } catch (error) {
    console.error('❌ Basic API test failed:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
    throw error;
  }
}

// Run the appropriate test
if (process.argv[2] === 'basic') {
  testBasicAPI();
} else {
  testOpenRouterAPI();
}

module.exports = { testOpenRouterAPI, testBasicAPI };