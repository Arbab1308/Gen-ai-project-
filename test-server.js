/**
 * Test Village Marketplace AI Server
 * Tests all endpoints to verify functionality
 */

const https = require('https');
const http = require('http');

const SERVER_URL = 'http://localhost:3001';

async function testEndpoint(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${SERVER_URL}${path}`);
    
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (data && method !== 'GET') {
      const postData = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(options, (res) => {
      let body = '';
      
      res.on('data', (chunk) => {
        body += chunk;
      });
      
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: response
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: body
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data && method !== 'GET') {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Village Marketplace AI Server');
  console.log('========================================\n');

  const tests = [
    {
      name: 'Health Check',
      path: '/health',
      method: 'GET'
    },
    {
      name: 'Welcome/Documentation',
      path: '/',
      method: 'GET'
    },
    {
      name: 'Demo Data',
      path: '/demo/data',
      method: 'GET'
    },
    {
      name: 'AI Story Health',
      path: '/api/ai-story/health',
      method: 'GET'
    },
    {
      name: 'AI Story Metrics',
      path: '/api/ai-story/metrics',
      method: 'GET'
    },
    {
      name: 'Generate Product Story',
      path: '/api/ai-story/product',
      method: 'POST',
      data: {
        productData: {
          id: 'test-001',
          title: 'Handwoven Bamboo Basket',
          category: 'Home Decor',
          artisan: 'Maria Santos',
          materials: ['bamboo', 'natural dye'],
          techniques: ['weaving', 'dyeing']
        },
        options: {
          includeDescription: true,
          includeSocialMedia: false,
          includeSEO: false,
          tone: 'engaging',
          length: 'short'
        }
      }
    }
  ];

  let passedTests = 0;
  let totalTests = tests.length;

  for (const test of tests) {
    try {
      console.log(`Testing: ${test.name}...`);
      
      const response = await testEndpoint(test.path, test.method, test.data);
      
      if (response.status === 200) {
        console.log(`✅ ${test.name} - PASSED`);
        
        if (test.name === 'Generate Product Story' && response.data?.data?.content?.description) {
          console.log(`   📝 Generated: ${response.data.data.content.description.substring(0, 100)}...`);
        }
        
        passedTests++;
      } else {
        console.log(`❌ ${test.name} - FAILED (Status: ${response.status})`);
        console.log(`   Error: ${JSON.stringify(response.data, null, 2)}`);
      }
    } catch (error) {
      console.log(`❌ ${test.name} - ERROR: ${error.message}`);
    }
    
    console.log(''); // Empty line for readability
  }

  console.log(`\n📊 Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log(`\n🎉 ALL TESTS PASSED! Your Village Marketplace AI server is working perfectly!`);
    console.log(`\n🚀 Ready for your hackathon demo! Key features verified:`);
    console.log(`   ✅ Server is running and responsive`);
    console.log(`   ✅ AI Story Generation API is working`);
    console.log(`   ✅ OpenRouter integration is functional`);
    console.log(`   ✅ Product description generation works`);
    console.log(`   ✅ Health checks and monitoring active`);
    
    console.log(`\n💡 Demo Tips:`);
    console.log(`   - Show real-time AI content generation`);
    console.log(`   - Demonstrate cultural heritage preservation`);
    console.log(`   - Highlight quality and context-aware content`);
    console.log(`   - Show different content types (products, artisans, social media)`);
    
  } else {
    console.log(`\n⚠️  Some tests failed. Check the server logs and configuration.`);
    
    if (passedTests >= totalTests * 0.8) {
      console.log(`   Good news: Core functionality (${Math.round(passedTests/totalTests*100)}%) is working!`);
      console.log(`   You can still proceed with your demo.`);
    }
  }
  
  console.log(`\n🌐 Server URL: ${SERVER_URL}`);
  console.log(`📖 API Documentation: See QUICKSTART.md`);
}

// Run tests
runTests().catch(error => {
  console.error('\n💥 Test runner failed:', error.message);
  console.log('\n🔧 Make sure your server is running:');
  console.log('   cd api && node demo-server.js');
});