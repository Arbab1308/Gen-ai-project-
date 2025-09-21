#!/usr/bin/env node

/**
 * Setup and Test Script for Google Cloud AI Integration
 * 
 * This script helps set up and test the Google Cloud AI integration
 * for the Village Marketplace project.
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('🏪 Village Marketplace - Google Cloud AI Setup & Test');
console.log('===================================================\n');

async function main() {
  try {
    // 1. Check environment setup
    console.log('1️⃣  Checking Environment Setup...\n');
    await checkEnvironmentSetup();
    
    // 2. Verify required files
    console.log('\n2️⃣  Verifying Required Files...\n');
    await checkRequiredFiles();
    
    // 3. Test Google Cloud AI services
    console.log('\n3️⃣  Testing Google Cloud AI Services...\n');
    await testGoogleCloudAI();
    
    // 4. Run AI Story Service demo
    console.log('\n4️⃣  Running AI Story Service Demo...\n');
    await runAIStoryDemo();
    
    // 5. Test API endpoints
    console.log('\n5️⃣  Testing API Endpoints (if server is running)...\n');
    await testAPIEndpoints();
    
    console.log('\n✅ Setup and testing completed successfully!');
    console.log('\n📖 Next Steps:');
    console.log('1. Copy .env.example to .env and fill in your API keys');
    console.log('2. Add your Google Cloud service account JSON file');
    console.log('3. Start the server: npm run dev');
    console.log('4. Test the API endpoints using the examples below');
    console.log('5. Integrate with your React frontend');
    
    printUsageExamples();
    
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.error('\n🔧 Troubleshooting Guide:');
    console.error('1. Ensure all required environment variables are set');
    console.error('2. Check your Google Cloud credentials');
    console.error('3. Verify network connectivity');
    console.error('4. Review the error logs for specific issues');
    process.exit(1);
  }
}

async function checkEnvironmentSetup() {
  const requiredEnvVars = [
    'OPENROUTER_API_KEY',
    'GOOGLE_CLOUD_PROJECT_ID'
  ];
  
  const optionalEnvVars = [
    'OPENROUTER_MODEL',
    'GEMINI_API_KEY',
    'GOOGLE_API_KEY',
    'GOOGLE_APPLICATION_CREDENTIALS',
    'VERTEX_AI_LOCATION'
  ];
  
  console.log('Required Environment Variables:');
  let missingRequired = [];
  
  requiredEnvVars.forEach(envVar => {
    const value = process.env[envVar];
    if (value) {
      console.log(`✅ ${envVar}: ${'*'.repeat(Math.min(value.length, 20))}...`);
    } else {
      console.log(`❌ ${envVar}: Not set`);
      missingRequired.push(envVar);
    }
  });
  
  console.log('\nOptional Environment Variables:');
  optionalEnvVars.forEach(envVar => {
    const value = process.env[envVar];
    if (value) {
      console.log(`✅ ${envVar}: ${'*'.repeat(Math.min(value.length, 20))}...`);
    } else {
      console.log(`⚠️  ${envVar}: Not set (optional)`);
    }
  });
  
  if (missingRequired.length > 0) {
    throw new Error(`Missing required environment variables: ${missingRequired.join(', ')}`);
  }
  
  console.log('\n✅ Environment setup looks good!');
}

async function checkRequiredFiles() {
  const requiredFiles = [
    './api/src/services/googleCloudAI.js',
    './api/src/services/aiStoryService.js',
    './api/src/routes/ai-story.js',
    './api/demo-ai-story.js',
    './.env.example'
  ];
  
  console.log('Checking required files:');
  
  for (const filePath of requiredFiles) {
    const fullPath = path.join(__dirname, filePath);
    if (fs.existsSync(fullPath)) {
      const stats = fs.statSync(fullPath);
      console.log(`✅ ${filePath} (${(stats.size / 1024).toFixed(1)}KB)`);
    } else {
      console.log(`❌ ${filePath} - Missing!`);
      throw new Error(`Required file missing: ${filePath}`);
    }
  }
  
  console.log('\n✅ All required files are present!');
}

async function testGoogleCloudAI() {
  try {
    // Test if we can import and initialize the service
    const googleCloudAI = require('./api/src/services/googleCloudAI');
    
    console.log('Testing Google Cloud AI service initialization...');
    
    // Test health check
    const health = await googleCloudAI.checkHealth();
    console.log('Health Status:', health.status);
    console.log('Capabilities:', health.capabilities);
    
    if (health.status === 'healthy') {
      console.log('✅ Google Cloud AI service is healthy!');
    } else {
      console.log('⚠️  Google Cloud AI service has issues:', health.error);
    }
    
    // Test basic functionality with fallbacks
    console.log('\nTesting basic AI functionality...');
    
    const testProduct = {
      id: 'test-001',
      title: 'Test Handwoven Basket',
      category: 'Home Decor',
      artisan: 'Test Artisan',
      materials: ['bamboo', 'natural fiber'],
      techniques: ['weaving', 'dyeing']
    };
    
    try {
      const description = await googleCloudAI.generateProductDescription(testProduct);
      console.log('✅ Product description generated successfully');
      console.log('Sample output:', description.substring(0, 100) + '...');
    } catch (error) {
      console.log('⚠️  Product description generation failed, using fallback');
      const fallback = googleCloudAI.getFallbackDescription(testProduct);
      console.log('Fallback output:', fallback.substring(0, 100) + '...');
    }
    
  } catch (error) {
    console.log('❌ Google Cloud AI test failed:', error.message);
    throw error;
  }
}

async function runAIStoryDemo() {
  try {
    console.log('Running AI Story Service demo...');
    
    const { runDemo } = require('./api/demo-ai-story');
    
    // Create a promise that resolves when demo completes
    await new Promise((resolve, reject) => {
      const originalLog = console.log;
      const originalError = console.error;
      
      // Capture demo output
      const demoOutput = [];
      console.log = (...args) => {
        demoOutput.push(args.join(' '));
        originalLog(...args);
      };
      
      console.error = (...args) => {
        demoOutput.push('ERROR: ' + args.join(' '));
        originalError(...args);
        reject(new Error(args.join(' ')));
      };
      
      // Run the demo
      runDemo()
        .then(() => {
          console.log = originalLog;
          console.error = originalError;
          console.log('✅ AI Story Service demo completed successfully!');
          resolve();
        })
        .catch((error) => {
          console.log = originalLog;
          console.error = originalError;
          console.log('⚠️  Demo completed with some issues:', error.message);
          resolve(); // Don't fail the entire setup for demo issues
        });
    });
    
  } catch (error) {
    console.log('⚠️  Demo failed:', error.message);
    // Don't throw here - demo failure shouldn't stop setup
  }
}

async function testAPIEndpoints() {
  try {
    // Check if server is running
    const http = require('http');
    const port = process.env.PORT || 3000;
    
    const testConnection = () => {
      return new Promise((resolve, reject) => {
        const req = http.request({
          hostname: 'localhost',
          port: port,
          path: '/health/live',
          method: 'GET',
          timeout: 2000
        }, (res) => {
          resolve(res.statusCode === 200);
        });
        
        req.on('error', () => resolve(false));
        req.on('timeout', () => resolve(false));
        req.end();
      });
    };
    
    const serverRunning = await testConnection();
    
    if (!serverRunning) {
      console.log('⚠️  Server not running on port', port);
      console.log('To test API endpoints, start the server with: npm run dev');
      return;
    }
    
    console.log('✅ Server is running! Testing API endpoints...');
    
    // Test AI Story health endpoint
    const testEndpoint = (path, method = 'GET', data = null) => {
      return new Promise((resolve, reject) => {
        const options = {
          hostname: 'localhost',
          port: port,
          path: path,
          method: method,
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 5000
        };
        
        const req = http.request(options, (res) => {
          let body = '';
          res.on('data', (chunk) => body += chunk);
          res.on('end', () => {
            try {
              const result = JSON.parse(body);
              resolve({ status: res.statusCode, data: result });
            } catch (error) {
              resolve({ status: res.statusCode, data: body });
            }
          });
        });
        
        req.on('error', reject);
        req.on('timeout', () => reject(new Error('Timeout')));
        
        if (data) {
          req.write(JSON.stringify(data));
        }
        req.end();
      });
    };
    
    // Test health endpoint
    const healthResponse = await testEndpoint('/api/ai-story/health');
    if (healthResponse.status === 200) {
      console.log('✅ AI Story health endpoint working');
    } else {
      console.log('⚠️  AI Story health endpoint issue:', healthResponse.status);
    }
    
    // Test metrics endpoint
    const metricsResponse = await testEndpoint('/api/ai-story/metrics');
    if (metricsResponse.status === 200) {
      console.log('✅ AI Story metrics endpoint working');
    } else {
      console.log('⚠️  AI Story metrics endpoint issue:', metricsResponse.status);
    }
    
  } catch (error) {
    console.log('⚠️  API endpoint testing failed:', error.message);
  }
}

function printUsageExamples() {
  console.log('\n📋 API Usage Examples:\n');
  
  console.log('1. Generate Product Story:');
  console.log('POST /api/ai-story/product');
  console.log(JSON.stringify({
    productData: {
      id: "product-123",
      title: "Handwoven Bamboo Basket",
      category: "Home Decor",
      artisan: "Maria Santos",
      materials: ["bamboo", "natural dye"],
      techniques: ["weaving", "dyeing"]
    },
    options: {
      includeDescription: true,
      includeSocialMedia: true,
      includeSEO: true,
      tone: "engaging",
      length: "medium"
    }
  }, null, 2));
  
  console.log('\n2. Generate Artisan Story:');
  console.log('POST /api/ai-story/artisan');
  console.log(JSON.stringify({
    artisanData: {
      id: "artisan-123",
      name: "Maria Santos",
      specialty: "Bamboo Weaving",
      location: "Philippines",
      experience: 25,
      techniques: ["traditional weaving", "natural dyeing"],
      culturalBackground: "Filipino indigenous crafts"
    },
    options: {
      tone: "inspiring",
      length: "long"
    }
  }, null, 2));
  
  console.log('\n3. Generate Marketing Copy:');
  console.log('POST /api/ai-story/marketing');
  console.log(JSON.stringify({
    productData: {
      id: "product-123",
      title: "Handwoven Bamboo Basket",
      category: "Home Decor",
      artisan: "Maria Santos"
    },
    marketingType: "email",
    options: {
      targetAudience: "home decor enthusiasts",
      callToAction: "Shop now",
      maxLength: 100
    }
  }, null, 2));
  
  console.log('\n4. Check Service Health:');
  console.log('GET /api/ai-story/health');
  
  console.log('\n5. Get Service Metrics:');
  console.log('GET /api/ai-story/metrics');
  
  console.log('\n💡 Testing with cURL:');
  console.log(`curl -X POST http://localhost:${process.env.PORT || 3000}/api/ai-story/product \\
  -H "Content-Type: application/json" \\
  -d '{"productData":{"id":"test-001","title":"Test Product","artisan":"Test Artisan"}}'`);
  
  console.log('\n🚀 Happy coding with Village Marketplace AI! 🎨');
}

// Run if this script is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  checkEnvironmentSetup,
  checkRequiredFiles,
  testGoogleCloudAI,
  runAIStoryDemo,
  testAPIEndpoints
};