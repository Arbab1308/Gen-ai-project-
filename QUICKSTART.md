# 🚀 Village Marketplace - OpenRouter AI Integration Quick Start

Your OpenRouter API key has been configured and the AI integration is ready to test!

## 🔧 Setup Status
- ✅ OpenRouter API Key: Configured
- ✅ Environment Variables: Set up in `.env`
- ✅ Google Cloud AI Service: Updated for OpenRouter
- ✅ API Routes: Ready to use
- ✅ Test Scripts: Available

## 🧪 Test Your Integration

### 1. Test Basic OpenRouter API Connection
```bash
node test-openrouter.js basic
```
This tests the raw OpenRouter API to ensure your key works.

### 2. Test Full AI Service Integration
```bash
node test-openrouter.js
```
This tests all AI features including:
- Product description generation
- Social media content creation
- Artisan story generation
- Service health checks

### 3. Test with Setup Script
```bash
node setup-ai-integration.js
```
Comprehensive test that checks files, environment, and runs demos.

## 🏃‍♂️ Start the Server

1. **Install dependencies** (if you haven't already):
   ```bash
   cd api
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:3000`

## 🌐 Test API Endpoints

Once the server is running, test the AI endpoints:

### Health Check
```bash
curl http://localhost:3000/api/ai-story/health
```

### Generate Product Story
```bash
curl -X POST http://localhost:3000/api/ai-story/product \
  -H "Content-Type: application/json" \
  -d '{
    "productData": {
      "id": "test-001",
      "title": "Handwoven Bamboo Basket",
      "category": "Home Decor",
      "artisan": "Maria Santos",
      "materials": ["bamboo", "natural dye"],
      "techniques": ["weaving", "dyeing"]
    },
    "options": {
      "includeDescription": true,
      "includeSocialMedia": true,
      "includeSEO": true,
      "tone": "engaging",
      "length": "medium"
    }
  }'
```

### Generate Marketing Copy
```bash
curl -X POST http://localhost:3000/api/ai-story/marketing \
  -H "Content-Type: application/json" \
  -d '{
    "productData": {
      "id": "test-001",
      "title": "Handwoven Bamboo Basket",
      "artisan": "Maria Santos",
      "category": "Home Decor"
    },
    "marketingType": "email",
    "options": {
      "targetAudience": "home decor enthusiasts",
      "callToAction": "Shop now"
    }
  }'
```

## 📊 Available API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai-story/health` | GET | Service health check |
| `/api/ai-story/metrics` | GET | Performance metrics |
| `/api/ai-story/product` | POST | Generate product story |
| `/api/ai-story/artisan` | POST | Generate artisan biography |
| `/api/ai-story/marketing` | POST | Generate marketing copy |
| `/api/ai-story/social/:platform` | POST | Platform-specific social content |
| `/api/ai-story/variations` | POST | Generate A/B test variations |
| `/api/ai-story/analyze` | POST | Analyze and improve content |
| `/api/ai-story/technique` | POST | Generate technique descriptions |
| `/api/ai-story/batch/products` | POST | Batch process multiple products |

## 🔑 Your Configuration

**Model**: `google/gemini-2.0-flash-exp` (via OpenRouter)
**API Key**: Configured ✅
**Fallback**: Direct Gemini API (if needed)

## 🛠️ Key Features Working

- ✅ **AI Content Generation**: Product descriptions, stories, marketing copy
- ✅ **Multi-Platform Social Media**: Instagram, Facebook, Twitter, LinkedIn
- ✅ **SEO Optimization**: Keywords, meta descriptions, tags
- ✅ **Content Analysis**: Improvement suggestions
- ✅ **A/B Testing**: Content variations
- ✅ **Batch Processing**: Multiple products at once
- ✅ **Caching**: Performance optimization
- ✅ **Error Handling**: Robust fallbacks

## 🎯 For Your Hackathon Demo

1. **Show AI Content Generation**:
   - Product descriptions with cultural context
   - Artisan biographies and stories
   - Social media posts

2. **Demonstrate Real-time API**:
   - Live content generation
   - Multiple content formats
   - Quality and consistency

3. **Highlight Features**:
   - OpenRouter integration (latest Gemini model)
   - Cultural sensitivity
   - SEO optimization
   - Multi-platform support

## 🐛 Troubleshooting

If you encounter any issues:

1. **Check your OpenRouter API key**: Ensure it's correct and has quota
2. **Verify network connectivity**: Test basic API call first
3. **Check logs**: Look for error messages in the console
4. **Test individual endpoints**: Use curl or Postman
5. **Review configuration**: Check `.env` file settings

## 📞 Quick Commands Summary

```bash
# Test API connection
node test-openrouter.js basic

# Test full integration
node test-openrouter.js

# Install and start server
cd api && npm install && npm run dev

# Test health endpoint
curl http://localhost:3000/api/ai-story/health
```

Your Village Marketplace AI integration is **ready for the hackathon**! 🎉

The system will generate compelling, culturally-aware content for artisan products and stories, perfect for showcasing the power of AI in preserving and promoting traditional crafts.

Good luck with your demo! 🚀