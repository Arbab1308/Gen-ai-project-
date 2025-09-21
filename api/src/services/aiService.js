const axios = require('axios');

class AIService {
  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY;
    this.baseURL = 'https://openrouter.ai/api/v1';
    this.model = 'google/gemini-pro-1.5';
    
    this.supportedLanguages = {
      english: {
        name: 'English',
        code: 'en',
        systemPrompt: 'You are a creative content writer specializing in traditional crafts and artisan stories. Your responses should be engaging, culturally sensitive, and help preserve traditional heritage while being appealing to modern audiences.'
      },
      hindi: {
        name: 'हिंदी (Hindi)',
        code: 'hi',
        systemPrompt: 'आप पारंपरिक शिल्प और कारीगर कहानियों में विशेषज्ञता रखने वाले एक रचनात्मक सामग्री लेखक हैं। आपकी प्रतिक्रियाएं आकर्षक, सांस्कृतिक रूप से संवेदनशील होनी चाहिए और पारंपरिक विरासत को संरक्षित करने में मदद करनी चाहिए जबकि आधुनिक दर्शकों के लिए आकर्षक भी होना चाहिए। कृपया हिंदी में उत्तर दें।'
      },
      gujarati: {
        name: 'ગુજરાતી (Gujarati)',
        code: 'gu',
        systemPrompt: 'તમે પરંપરાગત હસ્તકલા અને કારીગરોની વાર્તાઓમાં વિશેષજ્ઞતા ધરાવતા સર્જનાત્મક સામગ્રી લેખક છો. તમારા પ્રતિભાવો આકર્ષક, સાંસ્કૃતિક રીતે સંવેદનશીલ હોવા જોઈએ અને પરંપરાગત વારસાને સાચવવામાં મદદ કરવી જોઈએ જ્યારે આધુનિક પ્રેક્ષકો માટે આકર્ષક પણ હોવી જોઈએ. કૃપા કરીને ગુજરાતીમાં જવાબ આપો.'
      }
    };
    
    if (!this.apiKey) {
      throw new Error('OpenRouter API key is required');
    }
  }

  async generateContent(prompt, options = {}) {
    try {
      const language = options.language || 'english';
      const langConfig = this.supportedLanguages[language] || this.supportedLanguages.english;
      
      // Add language instruction to prompt if not English
      let finalPrompt = prompt;
      if (language !== 'english') {
        finalPrompt = `${prompt}\n\nIMPORTANT: Please respond in ${langConfig.name} language.`;
      }
      
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: langConfig.systemPrompt
            },
            {
              role: 'user',
              content: finalPrompt
            }
          ],
          max_tokens: options.maxTokens || 1000,
          temperature: options.temperature || 0.7,
          top_p: options.topP || 0.9
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.APP_URL || 'http://localhost:3001',
            'X-Title': 'Village Marketplace'
          },
          timeout: 60000 // 60 seconds timeout
        }
      );

      return {
        success: true,
        content: response.data.choices[0].message.content,
        usage: response.data.usage,
        language: langConfig.name
      };
    } catch (error) {
      console.error('AI Service Error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.error?.message || 'Failed to generate content'
      };
    }
  }

  async generateProductDescription(product, options = {}) {
    const prompt = `Create a compelling product description for a traditional handcrafted item:

Product Name: ${product.name}
Artisan: ${product.artisan}
Craft Type: ${product.craftType}
Materials: ${product.materials?.join(', ') || 'Traditional materials'}
Region: ${product.region || 'Local region'}
Cultural Significance: ${product.culturalSignificance || 'Traditional craft'}

Please write a 150-200 word description that:
1. Highlights the cultural heritage and traditional techniques
2. Emphasizes the uniqueness and handcrafted nature
3. Appeals to modern consumers who value authenticity
4. Includes the story behind the craft
5. Uses engaging, sensory language

Format the response as a single, flowing product description without headers or bullet points.`;

    return await this.generateContent(prompt, { maxTokens: 300, ...options });
  }

  async generateArtisanBio(artisan, options = {}) {
    const prompt = `Write a compelling biography for a traditional artisan:

Name: ${artisan.name}
Craft: ${artisan.craft}
Experience: ${artisan.yearsOfExperience} years
Location: ${artisan.location}
Traditional Techniques: ${artisan.techniques?.join(', ') || 'Traditional methods'}
Cultural Background: ${artisan.culturalBackground || 'Rich cultural heritage'}

Create a 200-250 word biography that:
1. Tells their personal story and journey into the craft
2. Highlights their expertise and unique approach
3. Connects their work to cultural heritage
4. Shows their passion and dedication
5. Makes them relatable to modern audiences

Write in third person and make it engaging and authentic.`;

    return await this.generateContent(prompt, { maxTokens: 400, ...options });
  }

  async generateSocialMediaContent(product, platform = 'instagram', options = {}) {
    const platformSpecs = {
      instagram: { length: '125 characters', hashtags: '10-15', tone: 'Visual and engaging' },
      facebook: { length: '200 characters', hashtags: '3-5', tone: 'Community-focused' },
      twitter: { length: '280 characters', hashtags: '2-3', tone: 'Concise and impactful' }
    };

    const spec = platformSpecs[platform] || platformSpecs.instagram;

    const prompt = `Create a ${platform} post for this handcrafted product:

Product: ${product.name}
Artisan: ${product.artisan}
Craft: ${product.craftType}
Story: ${product.story || 'Traditional handcrafted item'}

Create content that:
1. Stays within ${spec.length}
2. Includes ${spec.hashtags} relevant hashtags
3. Uses ${spec.tone} tone
4. Highlights the traditional craft aspect
5. Encourages engagement

Include emojis and make it platform-appropriate for ${platform}.`;

    return await this.generateContent(prompt, { maxTokens: 200, temperature: 0.8, ...options });
  }

  async generateMarketingCopy(product, copyType = 'email') {
    const copyTypes = {
      email: 'email newsletter subject line and preview text',
      ad: 'short advertising copy for online ads',
      website: 'website banner text',
      newsletter: 'newsletter feature article'
    };

    const prompt = `Create ${copyTypes[copyType]} for this traditional craft product:

Product: ${product.name}
Artisan: ${product.artisan}
Price: ${product.price ? '$' + product.price : 'Contact for pricing'}
Unique Features: ${product.features?.join(', ') || 'Handcrafted with traditional techniques'}

Generate compelling ${copyType} copy that:
1. Captures attention immediately
2. Highlights the traditional craft value
3. Creates urgency or desire
4. Includes a clear call to action
5. Respects the cultural significance

Keep it authentic and avoid overly commercial language.`;

    return await this.generateContent(prompt, { maxTokens: 250 });
  }

  async generateCraftStory(craft) {
    const prompt = `Write a compelling story about this traditional craft:

Craft Name: ${craft.name}
Origin: ${craft.origin}
History: ${craft.history || 'Ancient traditional craft'}
Techniques: ${craft.techniques?.join(', ') || 'Traditional methods'}
Cultural Importance: ${craft.culturalImportance || 'Important cultural heritage'}

Create a 300-400 word story that:
1. Takes readers on a journey through the craft's history
2. Explains the traditional techniques and their significance
3. Connects past traditions to present artisans
4. Emphasizes the importance of preserving this craft
5. Inspires appreciation for traditional skills

Make it engaging and educational, suitable for a general audience.`;

    return await this.generateContent(prompt, { maxTokens: 600 });
  }

  async generateSEOContent(product) {
    const prompt = `Generate SEO-optimized content for this traditional craft product:

Product: ${product.name}
Category: ${product.category}
Materials: ${product.materials?.join(', ') || 'Traditional materials'}
Origin: ${product.origin}

Create:
1. SEO title (60 characters max)
2. Meta description (155 characters max)
3. 5 relevant keywords
4. Short product summary for search engines

Focus on terms people would search for when looking for authentic, handcrafted, traditional items.`;

    return await this.generateContent(prompt, { maxTokens: 300 });
  }

  async generateMarketplaceStrategy(artisan, targetMarketplace) {
    const marketplaceSpecs = {
      etsy: {
        focus: 'Handmade and vintage items',
        audience: 'Creative consumers seeking unique items',
        fees: '6.5% transaction fee + payment processing',
        requirements: 'Must be handmade, vintage (20+ years), or craft supplies'
      },
      amazon: {
        focus: 'Mass market with handmade category',
        audience: 'General consumers with Prime shipping expectations',
        fees: 'Referral fees 8-15% + fulfillment fees',
        requirements: 'Brand registry helpful, professional product images required'
      },
      shopify: {
        focus: 'Own branded online store',
        audience: 'Direct customers, full control over branding',
        fees: '$29/month + 2.9% transaction fees',
        requirements: 'Domain, branding, marketing responsibility'
      },
      facebook: {
        focus: 'Social commerce through Facebook/Instagram',
        audience: 'Social media users, visual discovery',
        fees: '5% selling fee for on-site checkout',
        requirements: 'Business page, compliance with commerce policies'
      },
      instagram: {
        focus: 'Visual social selling',
        audience: 'Younger demographics, visual-first shoppers',
        fees: '5% selling fee',
        requirements: 'Business/creator account, high-quality visual content'
      }
    };

    const spec = marketplaceSpecs[targetMarketplace.toLowerCase()] || marketplaceSpecs.etsy;

    const prompt = `Create a comprehensive selling strategy for this traditional artisan to start selling on ${targetMarketplace}:

Artisan Profile:
Name: ${artisan.name}
Craft: ${artisan.craft}
Experience: ${artisan.yearsOfExperience} years
Location: ${artisan.location}
Specializations: ${artisan.specializations?.join(', ') || 'Traditional crafts'}
Current Online Presence: ${artisan.hasOnlineStore ? 'Yes' : 'Beginner level'}

Marketplace: ${targetMarketplace}
Focus: ${spec.focus}
Target Audience: ${spec.audience}
Fees: ${spec.fees}
Requirements: ${spec.requirements}

Create a step-by-step strategy that includes:

1. GETTING STARTED (Week 1-2):
   - Account setup requirements
   - Initial documentation needed
   - First steps to take

2. PRODUCT PREPARATION (Week 3-4):
   - Product photography guidelines
   - Pricing strategy for this marketplace
   - Inventory planning

3. LISTING OPTIMIZATION (Week 5-6):
   - Title and description best practices
   - SEO keywords for ${targetMarketplace}
   - Category selection

4. MARKETING & PROMOTION (Ongoing):
   - Platform-specific marketing tactics
   - Customer engagement strategies
   - Building reviews and reputation

5. LONG-TERM GROWTH (3-6 months):
   - Scaling strategies
   - Advanced features to utilize
   - Performance optimization

Make it actionable, specific to traditional crafts, and considerate of the artisan's experience level.`;

    return await this.generateContent(prompt, { maxTokens: 1200 });
  }

  async generateBusinessPlan(artisan) {
    const prompt = `Create a comprehensive business plan for this traditional artisan to grow their online presence:

Artisan Details:
Name: ${artisan.name}
Craft: ${artisan.craft}
Experience: ${artisan.yearsOfExperience} years
Location: ${artisan.location}
Specializations: ${artisan.specializations?.join(', ') || 'Traditional techniques'}
Monthly Production Capacity: ${artisan.monthlyCapacity || 'To be determined'}
Current Revenue: ${artisan.currentRevenue || 'Starting out'}

Create a business plan with these sections:

1. BUSINESS OVERVIEW:
   - Mission statement for preserving traditional crafts
   - Unique value proposition
   - Target customer segments

2. MARKET ANALYSIS:
   - Traditional craft market opportunities
   - Competitor landscape
   - Pricing positioning

3. PRODUCT STRATEGY:
   - Core product lines
   - Seasonal offerings
   - Custom/commissioned work

4. MARKETING STRATEGY:
   - Brand storytelling approach
   - Social media presence
   - Content marketing plan

5. SALES CHANNELS:
   - Recommended marketplaces (prioritized)
   - Direct sales opportunities
   - Wholesale potential

6. FINANCIAL PROJECTIONS:
   - Revenue goals (6 months, 1 year)
   - Cost structure
   - Break-even analysis

7. GROWTH PLAN:
   - Scaling production
   - Team building (if applicable)
   - Market expansion

8. ACTION PLAN:
   - Next 30 days priorities
   - 3-month milestones
   - 6-month goals

Focus on sustainable growth while preserving traditional craft authenticity.`;

    return await this.generateContent(prompt, { maxTokens: 800, temperature: 0.6 });
  }

  async generateMarketplaceComparison(artisan) {
    const prompt = `Compare the best online marketplaces for this traditional artisan:

Artisan Profile:
Craft: ${artisan.craft}
Experience Level: ${artisan.experienceLevel || 'Intermediate'}
Tech Comfort: ${artisan.techComfort || 'Moderate'}
Budget: ${artisan.budget || 'Limited startup budget'}
Time Availability: ${artisan.timeAvailability || 'Part-time'}
Target Market: ${artisan.targetMarket || 'Craft enthusiasts'}

Analyze and rank these platforms:
1. Etsy
2. Amazon Handmade
3. Shopify Store
4. Facebook/Instagram Shopping
5. Local/Regional marketplaces

For each platform, provide:

PROS:
- Why it's good for traditional crafts
- Specific advantages for this artisan

CONS:
- Potential challenges
- Limitations to consider

BEST FOR:
- What type of artisan/situation

RECOMMENDATION SCORE: (1-10)

FINAL RECOMMENDATION:
Rank the top 3 platforms for this artisan and explain why, including a suggested timeline for launching on each platform.

Consider factors like:
- Ease of use
- Audience fit
- Fees and costs
- Marketing support
- Brand control
- Long-term potential`;

    return await this.generateContent(prompt, { maxTokens: 1000 });
  }

  async generateSellerOnboardingGuide(marketplace, artisan) {
    const prompt = `Create a detailed step-by-step onboarding guide for getting started as a seller on ${marketplace}:

Artisan Background:
Name: ${artisan.name}
Craft Type: ${artisan.craft}
Tech Experience: ${artisan.techExperience || 'Beginner to Intermediate'}
Has Business Registration: ${artisan.hasBusinessReg ? 'Yes' : 'No'}
Has Tax ID: ${artisan.hasTaxId ? 'Yes' : 'No'}
Has Bank Account: ${artisan.hasBankAccount ? 'Yes' : 'Needs setup'}

Create a comprehensive guide with:

1. PRE-REGISTRATION CHECKLIST:
   - Documents needed
   - Business setup requirements
   - Equipment/tools needed

2. ACCOUNT SETUP (Step-by-step):
   - Registration process
   - Profile completion
   - Verification steps

3. FIRST PRODUCT LISTING:
   - Photo requirements and tips
   - Writing compelling descriptions
   - Pricing your first items

4. STORE SETUP:
   - Branding your shop
   - Policies to set up
   - Payment and shipping configuration

5. LAUNCH PREPARATION:
   - Testing your setup
   - First marketing activities
   - Getting initial reviews

6. WEEK 1 PRIORITIES:
   - Daily tasks for new sellers
   - Key metrics to watch
   - Common mistakes to avoid

7. ONGOING SUCCESS TIPS:
   - Regular maintenance tasks
   - Growth strategies
   - Customer service best practices

Make it beginner-friendly with specific, actionable steps. Include timeframes and effort estimates for each task.`;

    return await this.generateContent(prompt, { maxTokens: 1200 });
  }

  async generateMarketingCalendar(artisan, timeframe = '3months') {
    const prompt = `Create a ${timeframe} marketing calendar for this traditional artisan:

Artisan Details:
Craft: ${artisan.craft}
Seasonal Products: ${artisan.seasonalProducts ? 'Yes' : 'No'}
Social Media Presence: ${artisan.socialMedia || 'Starting out'}
Content Creation Ability: ${artisan.contentSkills || 'Learning'}
Time Available: ${artisan.marketingTime || '5-10 hours per week'}
Budget: ${artisan.marketingBudget || '$50-100/month'}

Create a month-by-month marketing calendar that includes:

MONTH 1 - FOUNDATION:
Week 1:
- Content themes
- Posting schedule
- Key activities

Week 2-4:
- Specific post ideas
- Product photography sessions
- Community engagement

MONTH 2 - GROWTH:
- Seasonal content opportunities
- Collaboration ideas
- Email marketing start

MONTH 3 - OPTIMIZATION:
- Performance review
- Strategy adjustments
- Scaling activities

For each activity, include:
- Platform recommendations
- Content ideas specific to traditional crafts
- Engagement strategies
- Hashtag suggestions
- Cultural storytelling opportunities

Focus on authentic storytelling that preserves cultural heritage while appealing to modern consumers.`;

    return await this.generateContent(prompt, { maxTokens: 1000 });
  }

  getSupportedLanguages() {
    return Object.keys(this.supportedLanguages).map(key => {
      const lang = this.supportedLanguages[key];
      return {
        key,
        name: lang.name,
        code: lang.code
      };
    });
  }

  isLanguageSupported(language) {
    return this.supportedLanguages.hasOwnProperty(language);
  }
}

module.exports = new AIService();