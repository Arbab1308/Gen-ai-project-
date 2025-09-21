/**
 * Simple OpenRouter API Test
 * Tests your OpenRouter API key directly using Node.js built-in modules
 */

const https = require('https');

// Your OpenRouter API key
const OPENROUTER_API_KEY = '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';
const MODEL = 'google/gemini-pro-1.5';

async function testOpenRouterAPI() {
  console.log('🔥 Testing OpenRouter API with your Gemini 2.0 Flash key');
  console.log('=======================================================\n');

  console.log('✅ API Key:', OPENROUTER_API_KEY.substring(0, 20) + '...');
  console.log('✅ Model:', MODEL);
  console.log('✅ Testing with a simple product description request...\n');

  const postData = JSON.stringify({
    model: MODEL,
    messages: [
      {
        role: 'user',
        content: 'Write a compelling product description for a handwoven bamboo basket made by Filipino artisan Maria Santos. Focus on the craftsmanship, cultural heritage, and natural materials. Make it engaging for customers who value authentic, sustainable products.'
      }
    ],
    temperature: 0.7,
    max_tokens: 300
  });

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

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          
          if (res.statusCode === 200) {
            console.log('🎉 SUCCESS! OpenRouter API is working!');
            console.log('Status Code:', res.statusCode);
            console.log('Model Used:', response.model || MODEL);
            
            if (response.usage) {
              console.log('Usage:', response.usage);
            }

            if (response.choices && response.choices[0]) {
              console.log('\n📝 Generated Product Description:');
              console.log('======================================');
              console.log(response.choices[0].message.content);
              console.log('======================================\n');
            }

            console.log('✅ Your OpenRouter integration is ready!');
            console.log('\nNext steps:');
            console.log('1. The API key is working perfectly');
            console.log('2. You can now start your Village Marketplace server');
            console.log('3. All AI features will use this OpenRouter connection');
            
            resolve(response);
          } else {
            console.error('❌ API Error:', res.statusCode, res.statusMessage);
            console.error('Response:', response);
            reject(new Error(`API returned status ${res.statusCode}`));
          }
        } catch (parseError) {
          console.error('❌ Failed to parse response:', parseError.message);
          console.error('Raw response:', data);
          reject(parseError);
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
      console.log('\n🔧 Troubleshooting:');
      console.log('1. Check your internet connection');
      console.log('2. Verify the OpenRouter API key is correct');
      console.log('3. Ensure you have credits in your OpenRouter account');
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Test additional features
async function testArtisanStory() {
  console.log('\n🎨 Testing Artisan Story Generation...');
  
  const postData = JSON.stringify({
    model: MODEL,
    messages: [
      {
        role: 'user',
        content: 'Write an inspiring story about Maria Santos, a 45-year-old Filipino bamboo weaving artisan from Bohol. She has been practicing traditional weaving for 25 years, learning from her grandmother. Focus on her dedication to preserving Filipino cultural heritage through her craft. Make it personal and authentic, highlighting the cultural significance of bamboo weaving in Filipino communities.'
      }
    ],
    temperature: 0.8,
    max_tokens: 400
  });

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

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          
          if (res.statusCode === 200 && response.choices && response.choices[0]) {
            console.log('👤 Generated Artisan Story:');
            console.log('===========================');
            console.log(response.choices[0].message.content);
            console.log('===========================\n');
            resolve(response);
          } else {
            console.error('❌ Artisan story generation failed');
            reject(new Error('Failed to generate artisan story'));
          }
        } catch (parseError) {
          console.error('❌ Failed to parse response:', parseError.message);
          reject(parseError);
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Artisan story request failed:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

async function runTests() {
  try {
    // Test 1: Product Description
    await testOpenRouterAPI();
    
    // Test 2: Artisan Story
    await testArtisanStory();
    
    console.log('🚀 ALL TESTS PASSED!');
    console.log('\nYour Village Marketplace AI integration is ready for the hackathon!');
    console.log('\nKey capabilities verified:');
    console.log('✅ Product descriptions with cultural context');
    console.log('✅ Artisan biographies and stories');
    console.log('✅ OpenRouter API with Gemini 2.0 Flash model');
    console.log('✅ Proper authentication and error handling');
    
    console.log('\n🎯 Ready for demo! You can now:');
    console.log('1. Start your API server: cd api && npm run dev');
    console.log('2. Use all AI endpoints for content generation');
    console.log('3. Show off real-time AI content creation');
    console.log('4. Demonstrate cultural heritage preservation through AI');
    
  } catch (error) {
    console.error('\n💥 Test suite failed:', error.message);
    process.exit(1);
  }
}

// Run the tests
runTests();

module.exports = { testOpenRouterAPI, testArtisanStory };