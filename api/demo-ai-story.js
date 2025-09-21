/**
 * Demo Script for AI Story Generation Service
 * 
 * This script demonstrates the AI Story Generation capabilities
 * integrated with Google Cloud AI services.
 */

require('dotenv').config();
const aiStoryService = require('./src/services/aiStoryService');
const googleCloudAI = require('./src/services/googleCloudAI');

// Demo data for testing
const demoProduct = {
  id: 'demo-product-001',
  title: 'Handwoven Bamboo Basket',
  category: 'Home Decor',
  artisan: 'Maria Santos',
  materials: ['bamboo', 'natural dye', 'cotton thread'],
  techniques: ['weaving', 'natural dyeing', 'traditional basketry'],
  keywords: ['handmade', 'bamboo', 'sustainable', 'traditional', 'home decor'],
  description: 'A beautiful handwoven basket made with traditional techniques',
  price: 45.00,
  location: 'Philippines'
};

const demoArtisan = {
  id: 'demo-artisan-001',
  name: 'Maria Santos',
  specialty: 'Bamboo Weaving',
  location: 'Bohol, Philippines',
  experience: 25,
  techniques: ['traditional weaving', 'natural dyeing', 'bamboo preparation'],
  culturalBackground: 'Filipino indigenous crafts tradition',
  biography: 'Third-generation bamboo artisan specializing in traditional Filipino basket weaving'
};

async function runDemo() {
  console.log('🎨 Village Marketplace - AI Story Generation Demo');
  console.log('================================================\n');

  try {
    // 1. Health check
    console.log('1. Checking AI services health...');
    const health = await aiStoryService.checkHealth();
    console.log('Health Status:', health.status);
    console.log('Google Cloud AI Capabilities:', health.dependencies?.googleCloudAI?.capabilities);
    console.log('');

    // 2. Generate product story
    console.log('2. Generating Product Story...');
    console.log('Product:', demoProduct.title, 'by', demoProduct.artisan);
    
    const productStory = await aiStoryService.generateProductStory(demoProduct, {
      includeDescription: true,
      includeSocialMedia: true,
      includeSEO: true,
      platforms: ['instagram', 'facebook', 'twitter'],
      tone: 'engaging',
      length: 'medium',
      includeFeatures: true,
      includeCulturalContext: true
    });

    console.log('\n📝 Generated Product Description:');
    console.log(productStory.content.description);
    
    if (productStory.content.socialMedia) {
      console.log('\n📱 Social Media Content:');
      Object.entries(productStory.content.socialMedia).forEach(([platform, content]) => {
        console.log(`\n${platform.toUpperCase()}:`);
        console.log(content);
      });
    }

    if (productStory.content.seo) {
      console.log('\n🔍 SEO Content:');
      console.log('Keywords:', productStory.content.seo.keywords?.join(', '));
      console.log('Meta Description:', productStory.content.seo.metaDescription);
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // 3. Generate artisan story
    console.log('3. Generating Artisan Story...');
    console.log('Artisan:', demoArtisan.name, '-', demoArtisan.specialty);
    
    const artisanStory = await aiStoryService.generateArtisanStory(demoArtisan, {
      includeBiography: true,
      includeJourney: true,
      includeTechniques: true,
      includeCulturalHeritage: true,
      tone: 'inspiring',
      length: 'long'
    });

    console.log('\n👤 Generated Artisan Biography:');
    console.log(artisanStory.content.biography);

    if (artisanStory.content.techniques) {
      console.log('\n🔧 Technique Descriptions:');
      Object.entries(artisanStory.content.techniques).forEach(([technique, description]) => {
        console.log(`\n${technique.toUpperCase()}:`);
        console.log(description);
      });
    }

    if (artisanStory.content.culturalHeritage) {
      console.log('\n🏛️ Cultural Heritage Context:');
      console.log(artisanStory.content.culturalHeritage);
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // 4. Generate marketing copy
    console.log('4. Generating Marketing Copy...');
    
    const emailCopy = await aiStoryService.generateMarketingCopy(demoProduct, 'email', {
      targetAudience: 'home decor enthusiasts',
      callToAction: 'Shop this handcrafted treasure today',
      maxLength: 100
    });

    console.log('\n📧 Email Marketing Copy:');
    console.log(emailCopy);

    const adCopy = await aiStoryService.generateMarketingCopy(demoProduct, 'ad', {
      targetAudience: 'sustainable living advocates',
      callToAction: 'Bring authentic craftsmanship home',
      maxLength: 80
    });

    console.log('\n📢 Advertisement Copy:');
    console.log(adCopy);

    console.log('\n' + '='.repeat(50) + '\n');

    // 5. Generate content variations
    console.log('5. Generating Content Variations...');
    
    const baseContent = productStory.content.description;
    const variations = await aiStoryService.generateContentVariations(baseContent, 3, {
      varyTone: true,
      varyLength: true,
      varyStructure: false
    });

    console.log('\n🔄 Content Variations for A/B Testing:');
    variations.forEach((variation, index) => {
      console.log(`\nVariation ${index + 1} (${variation.options.tone}, ${variation.options.length}):`);
      console.log(variation.content);
    });

    console.log('\n' + '='.repeat(50) + '\n');

    // 6. Analyze content
    console.log('6. Analyzing Content Quality...');
    
    const analysis = await aiStoryService.analyzeAndImproveContent(
      productStory.content.description,
      'description',
      {
        targetAudience: 'international buyers',
        improvementAreas: ['engagement', 'cultural sensitivity', 'SEO']
      }
    );

    console.log('\n📊 Content Analysis:');
    console.log(analysis.analysis);

    console.log('\n' + '='.repeat(50) + '\n');

    // 7. Service metrics
    console.log('7. Service Performance Metrics...');
    
    const metrics = aiStoryService.getMetrics();
    console.log('\n📈 AI Story Service Metrics:');
    console.log('Total Generated:', metrics.totalGenerated);
    console.log('Success Rate:', (metrics.successRate * 100).toFixed(2) + '%');
    console.log('Average Response Time:', metrics.averageResponseTime.toFixed(2) + 'ms');
    console.log('Cache Size:', metrics.cacheSize);

    console.log('\n' + '='.repeat(50) + '\n');

    // 8. Test Google Cloud Vision (if image available)
    console.log('8. Testing Image Analysis...');
    console.log('Note: Image analysis requires actual image files. Showing fallback analysis.');
    
    const imageAnalysis = await googleCloudAI.getFallbackImageAnalysis();
    console.log('\n🖼️ Image Analysis (Fallback):');
    console.log('Materials detected:', imageAnalysis.materials);
    console.log('Techniques detected:', imageAnalysis.techniques);
    console.log('Suggestions:', imageAnalysis.suggestions);

    console.log('\n✅ Demo completed successfully!');
    console.log('\nNext Steps:');
    console.log('1. Set up your Google Cloud credentials in .env file');
    console.log('2. Test with real API calls using the /api/ai-story endpoints');
    console.log('3. Upload product images to test Vision API integration');
    console.log('4. Integrate with your frontend application');

  } catch (error) {
    console.error('\n❌ Demo failed with error:', error.message);
    console.error('Stack trace:', error.stack);
    
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check your .env file has all required Google Cloud credentials');
    console.log('2. Verify GEMINI_API_KEY is valid and has quota');
    console.log('3. Ensure GOOGLE_APPLICATION_CREDENTIALS points to valid service account');
    console.log('4. Check network connectivity to Google Cloud APIs');
  }
}

// Additional test functions for specific features
async function testSpecificFeature(feature) {
  console.log(`\n🧪 Testing ${feature} feature...\n`);
  
  switch (feature) {
    case 'product-description':
      const description = await googleCloudAI.generateProductDescription(demoProduct);
      console.log('Generated Description:', description);
      break;
      
    case 'social-media':
      const socialContent = await googleCloudAI.generateSocialMediaContent(demoProduct, 'instagram');
      console.log('Instagram Content:', socialContent);
      break;
      
    case 'artisan-story':
      const story = await googleCloudAI.generateArtisanStory(demoArtisan);
      console.log('Artisan Story:', story);
      break;
      
    case 'seo-content':
      const seoContent = await googleCloudAI.generateSEOContent(demoProduct.description);
      console.log('SEO Content:', seoContent);
      break;
      
    default:
      console.log('Unknown feature. Available: product-description, social-media, artisan-story, seo-content');
  }
}

// Run the demo
if (require.main === module) {
  const feature = process.argv[2];
  
  if (feature && feature !== 'full') {
    testSpecificFeature(feature);
  } else {
    runDemo();
  }
}

module.exports = {
  runDemo,
  testSpecificFeature,
  demoProduct,
  demoArtisan
};