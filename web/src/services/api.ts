import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Language {
  key: string;
  name: string;
  code: string;
}

export interface ArtisanData {
  name: string;
  craft: string;
  yearsOfExperience?: number;
  location?: string;
  specializations?: string[];
  techniques?: string[];
  culturalBackground?: string;
}

export interface ProductData {
  name: string;
  artisan: string;
  craftType: string;
  materials?: string[];
  region?: string;
  culturalSignificance?: string;
  story?: string;
}

export interface AIGenerationOptions {
  language?: string;
  maxTokens?: number;
  temperature?: number;
}

// API Services
export const apiService = {
  // Health check
  async healthCheck() {
    // Health endpoint is at root level, not under /api
    const response = await axios.get('http://localhost:3001/health');
    return response.data;
  },

  // Language services
  async getSupportedLanguages(): Promise<Language[]> {
    const response = await api.get('/language/supported');
    return response.data.data;
  },

  async getLanguageDemo(language: string) {
    const response = await api.get(`/language/demo/${language}`);
    return response.data;
  },

  async testLanguage(prompt: string, language: string = 'english', options: AIGenerationOptions = {}) {
    const response = await api.post('/language/test', {
      prompt,
      language,
      options
    });
    return response.data;
  },

  // AI Content Generation
  async generateProductDescription(product: ProductData, options: AIGenerationOptions = {}) {
    const response = await api.post('/ai/generate/product-description', {
      ...product,
      ...options
    });
    return response.data;
  },

  async generateArtisanBio(artisan: ArtisanData, options: AIGenerationOptions = {}) {
    const response = await api.post('/ai/generate/artisan-bio', {
      ...artisan,
      ...options
    });
    return response.data;
  },

  async generateSocialMedia(product: ProductData, platform: string = 'instagram', options: AIGenerationOptions = {}) {
    const response = await api.post('/ai/generate/social-media', {
      ...product,
      platform,
      ...options
    });
    return response.data;
  },

  async generateMarketingCopy(product: ProductData, copyType: string = 'email', options: AIGenerationOptions = {}) {
    const response = await api.post('/ai/generate/marketing-copy', {
      ...product,
      copyType,
      ...options
    });
    return response.data;
  },

  async generateCraftStory(craft: any, options: AIGenerationOptions = {}) {
    const response = await api.post('/ai/generate/craft-story', {
      ...craft,
      ...options
    });
    return response.data;
  },

  async generateSEOContent(product: ProductData, options: AIGenerationOptions = {}) {
    const response = await api.post('/ai/generate/seo-content', {
      ...product,
      ...options
    });
    return response.data;
  },

  async getAIDemo() {
    const response = await api.get('/ai/demo');
    return response.data;
  },

  // Strategy services
  async generateMarketplacePlan(artisan: ArtisanData, targetMarketplace: string, options: AIGenerationOptions = {}) {
    const response = await api.post('/strategy/marketplace-plan', {
      artisan,
      targetMarketplace,
      ...options
    });
    return response.data;
  },

  async generateBusinessPlan(artisan: ArtisanData, options: AIGenerationOptions = {}) {
    const response = await api.post('/strategy/business-plan', {
      artisan,
      ...options
    });
    return response.data;
  },

  async generateMarketplaceComparison(artisan: ArtisanData, options: AIGenerationOptions = {}) {
    const response = await api.post('/strategy/marketplace-comparison', {
      artisan,
      ...options
    });
    return response.data;
  },

  async generateSellerGuide(marketplace: string, artisan: ArtisanData, options: AIGenerationOptions = {}) {
    const response = await api.post('/strategy/seller-guide', {
      marketplace,
      artisan,
      ...options
    });
    return response.data;
  },

  async generateMarketingCalendar(artisan: ArtisanData, timeframe: string = '3months', options: AIGenerationOptions = {}) {
    const response = await api.post('/strategy/marketing-calendar', {
      artisan,
      timeframe,
      ...options
    });
    return response.data;
  },

  async getSupportedMarketplaces() {
    const response = await api.get('/strategy/marketplaces');
    return response.data;
  },

  async getStrategyDemo() {
    const response = await api.get('/strategy/demo');
    return response.data;
  },

  // Artisan services
  async getArtisans(params: any = {}) {
    const response = await api.get('/artisans', { params });
    return response.data;
  },

  async getArtisan(id: string) {
    const response = await api.get(`/artisans/${id}`);
    return response.data;
  },

  async createArtisan(artisan: ArtisanData) {
    const response = await api.post('/artisans', artisan);
    return response.data;
  },

  // Product services
  async getProducts(params: any = {}) {
    const response = await api.get('/products', { params });
    return response.data;
  },

  async getProduct(id: string) {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  async createProduct(product: any) {
    const response = await api.post('/products', product);
    return response.data;
  }
};

export default apiService;