import axios, { AxiosResponse } from 'axios';
import {
  Product,
  Artisan,
  Story,
  SearchQuery,
  SearchResult,
  Recommendation,
  AIGeneratedContent,
  ImageEnhancementOptions,
  ImageEnhancementResult,
  Gallery,
  ProductForm,
  ArtisanForm,
  ProductAnalytics,
  ApiResponse,
  PaginatedResponse,
  User,
  DashboardStats,
  StoryGenerationPrompt,
  StoryGenerationOptions,
} from '../types';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const API_TIMEOUT = 30000; // 30 seconds

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add authentication token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Generic API call wrapper
async function apiCall<T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  endpoint: string,
  data?: any,
  config?: any
): Promise<T> {
  try {
    const response: AxiosResponse<T> = await apiClient({
      method,
      url: endpoint,
      data,
      ...config,
    });
    return response.data;
  } catch (error: any) {
    console.error(`API Error (${method} ${endpoint}):`, error);
    throw {
      message: error.response?.data?.message || error.message || 'API request failed',
      status: error.response?.status,
      data: error.response?.data,
    };
  }
}

// Product API
export const productAPI = {
  // Get all products with filters and pagination
  getProducts: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    priceMin?: number;
    priceMax?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<Product>> => {
    return apiCall('GET', '/api/products', null, { params });
  },

  // Get a single product by ID
  getProduct: async (id: string, options?: { trackView?: boolean }): Promise<Product> => {
    return apiCall('GET', `/api/products/${id}`, null, { params: options });
  },

  // Create a new product
  createProduct: async (
    productData: ProductForm,
    options?: {
      autoEnhance?: boolean;
      autoGenerateContent?: boolean;
      autoIndex?: boolean;
    }
  ): Promise<Product> => {
    const formData = new FormData();
    
    // Append product data
    Object.entries(productData).forEach(([key, value]) => {
      if (key === 'images' && value) {
        // Handle file uploads
        (value as File[]).forEach((file, index) => {
          formData.append(`images[${index}]`, file);
        });
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    // Append options
    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        formData.append(key, value.toString());
      });
    }

    return apiCall('POST', '/api/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Update a product
  updateProduct: async (
    id: string,
    updateData: Partial<ProductForm>,
    options?: {
      autoEnhance?: boolean;
      autoGenerateContent?: boolean;
      updateIndex?: boolean;
    }
  ): Promise<Product> => {
    const formData = new FormData();
    
    Object.entries(updateData).forEach(([key, value]) => {
      if (key === 'images' && value) {
        (value as File[]).forEach((file, index) => {
          formData.append(`images[${index}]`, file);
        });
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        formData.append(key, value.toString());
      });
    }

    return apiCall('PUT', `/api/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Delete a product
  deleteProduct: async (id: string): Promise<{ success: boolean }> => {
    return apiCall('DELETE', `/api/products/${id}`);
  },

  // Get products by category
  getProductsByCategory: async (
    categoryId: string,
    options?: { limit?: number; offset?: number; sortBy?: string }
  ): Promise<Product[]> => {
    return apiCall('GET', `/api/products/category/${categoryId}`, null, { params: options });
  },

  // Get products by artisan
  getProductsByArtisan: async (
    artisanId: string,
    options?: { limit?: number; offset?: number; includeInactive?: boolean }
  ): Promise<Product[]> => {
    return apiCall('GET', `/api/products/artisan/${artisanId}`, null, { params: options });
  },

  // Get similar products
  getSimilarProducts: async (productId: string, count?: number): Promise<Product[]> => {
    return apiCall('GET', `/api/products/${productId}/similar`, null, {
      params: { count },
    });
  },

  // Track product interaction
  trackInteraction: async (
    productId: string,
    interaction: string,
    metadata?: any
  ): Promise<{ success: boolean }> => {
    return apiCall('POST', `/api/products/${productId}/interact`, {
      interaction,
      metadata,
    });
  },

  // Get product analytics
  getAnalytics: async (): Promise<ProductAnalytics> => {
    return apiCall('GET', '/api/products/analytics');
  },
};

// Search API
export const searchAPI = {
  // Perform semantic search
  search: async (query: SearchQuery): Promise<SearchResult> => {
    return apiCall('POST', '/api/search', query);
  },

  // Get search suggestions
  getSuggestions: async (query: string): Promise<string[]> => {
    return apiCall('GET', '/api/search/suggestions', null, {
      params: { q: query },
    });
  },

  // Get search analytics
  getAnalytics: async (): Promise<any> => {
    return apiCall('GET', '/api/search/analytics');
  },
};

// Artisan API
export const artisanAPI = {
  // Get all artisans
  getArtisans: async (params?: {
    page?: number;
    limit?: number;
    specialty?: string;
    location?: string;
  }): Promise<PaginatedResponse<Artisan>> => {
    return apiCall('GET', '/api/artisans', null, { params });
  },

  // Get a single artisan
  getArtisan: async (id: string): Promise<Artisan> => {
    return apiCall('GET', `/api/artisans/${id}`);
  },

  // Create artisan profile
  createArtisan: async (artisanData: ArtisanForm): Promise<Artisan> => {
    const formData = new FormData();
    
    Object.entries(artisanData).forEach(([key, value]) => {
      if (key === 'profileImage' && value) {
        formData.append('profileImage', value as File);
      } else if (key === 'portfolioImages' && value) {
        (value as File[]).forEach((file, index) => {
          formData.append(`portfolioImages[${index}]`, file);
        });
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    return apiCall('POST', '/api/artisans', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Update artisan profile
  updateArtisan: async (id: string, updateData: Partial<ArtisanForm>): Promise<Artisan> => {
    const formData = new FormData();
    
    Object.entries(updateData).forEach(([key, value]) => {
      if (key === 'profileImage' && value) {
        formData.append('profileImage', value as File);
      } else if (key === 'portfolioImages' && value) {
        (value as File[]).forEach((file, index) => {
          formData.append(`portfolioImages[${index}]`, file);
        });
      } else if (typeof value === 'object' && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    return apiCall('PUT', `/api/artisans/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// AI Story Generation API
export const aiStoryAPI = {
  // Generate product description
  generateDescription: async (
    prompt: StoryGenerationPrompt,
    options?: StoryGenerationOptions
  ): Promise<string> => {
    return apiCall('POST', '/api/ai/story/description', { prompt, options });
  },

  // Generate social media content
  generateSocialMedia: async (
    prompt: StoryGenerationPrompt,
    platform: string,
    options?: any
  ): Promise<string> => {
    return apiCall('POST', '/api/ai/story/social', { prompt, platform, options });
  },

  // Generate tags
  generateTags: async (prompt: string, options?: { count?: number }): Promise<string[]> => {
    return apiCall('POST', '/api/ai/story/tags', { prompt, options });
  },

  // Generate SEO keywords
  generateSEOKeywords: async (
    content: string,
    options?: { count?: number; includeLocalTerms?: boolean }
  ): Promise<string[]> => {
    return apiCall('POST', '/api/ai/story/seo-keywords', { content, options });
  },

  // Analyze product image
  analyzeImage: async (imageUrl: string): Promise<any> => {
    return apiCall('POST', '/api/ai/story/analyze-image', { imageUrl });
  },

  // Get content templates
  getTemplates: async (category?: string): Promise<any> => {
    return apiCall('GET', '/api/ai/story/templates', null, {
      params: { category },
    });
  },
};

// Image Enhancement API
export const imageAPI = {
  // Enhance single image
  enhanceImage: async (
    imageFile: File,
    options?: ImageEnhancementOptions
  ): Promise<ImageEnhancementResult> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    
    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value.toString());
        }
      });
    }

    return apiCall('POST', '/api/image/enhance', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Batch enhance images
  batchEnhance: async (
    imageFiles: File[],
    options?: ImageEnhancementOptions
  ): Promise<any> => {
    const formData = new FormData();
    
    imageFiles.forEach((file, index) => {
      formData.append(`images[${index}]`, file);
    });

    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value.toString());
        }
      });
    }

    return apiCall('POST', '/api/image/batch-enhance', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Create gallery
  createGallery: async (
    imageFiles: File[],
    options?: {
      template?: string;
      title?: string;
      description?: string;
      customization?: any;
    }
  ): Promise<Gallery> => {
    const formData = new FormData();
    
    imageFiles.forEach((file, index) => {
      formData.append(`images[${index}]`, file);
    });

    if (options) {
      Object.entries(options).forEach(([key, value]) => {
        if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value.toString());
        }
      });
    }

    return apiCall('POST', '/api/image/gallery', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Analyze image quality
  analyzeQuality: async (imageFile: File): Promise<any> => {
    const formData = new FormData();
    formData.append('image', imageFile);

    return apiCall('POST', '/api/image/analyze-quality', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Recommendation API
export const recommendationAPI = {
  // Get personalized recommendations
  getRecommendations: async (
    userId?: string,
    options?: {
      count?: number;
      category?: string;
      priceRange?: { min: number; max: number };
      excludeViewed?: boolean;
      strategy?: string;
    }
  ): Promise<Recommendation[]> => {
    return apiCall('GET', '/api/recommendations', null, {
      params: { userId, ...options },
    });
  },

  // Get similar products
  getSimilarProducts: async (productId: string, count?: number): Promise<Product[]> => {
    return apiCall('GET', `/api/recommendations/similar/${productId}`, null, {
      params: { count },
    });
  },

  // Track user interaction
  trackInteraction: async (
    userId: string,
    productId: string,
    interaction: string,
    metadata?: any
  ): Promise<{ success: boolean }> => {
    return apiCall('POST', '/api/recommendations/track', {
      userId,
      productId,
      interaction,
      metadata,
    });
  },

  // Get recommendation analytics
  getAnalytics: async (): Promise<any> => {
    return apiCall('GET', '/api/recommendations/analytics');
  },
};

// Stories API
export const storiesAPI = {
  // Get all stories
  getStories: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    author?: string;
  }): Promise<PaginatedResponse<Story>> => {
    return apiCall('GET', '/api/stories', null, { params });
  },

  // Get a single story
  getStory: async (id: string): Promise<Story> => {
    return apiCall('GET', `/api/stories/${id}`);
  },

  // Create a new story
  createStory: async (storyData: Partial<Story>): Promise<Story> => {
    return apiCall('POST', '/api/stories', storyData);
  },
};

// User API
export const userAPI = {
  // Get user profile
  getProfile: async (): Promise<User> => {
    return apiCall('GET', '/api/user/profile');
  },

  // Update user profile
  updateProfile: async (userData: Partial<User>): Promise<User> => {
    return apiCall('PUT', '/api/user/profile', userData);
  },

  // Get user dashboard stats
  getDashboardStats: async (): Promise<DashboardStats> => {
    return apiCall('GET', '/api/user/dashboard');
  },
};

// Authentication API
export const authAPI = {
  // Login
  login: async (email: string, password: string): Promise<{ user: User; token: string }> => {
    const response = await apiCall<{ user: User; token: string }>('POST', '/api/auth/login', {
      email,
      password,
    });
    
    // Store token and user data
    localStorage.setItem('authToken', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    
    return response;
  },

  // Register
  register: async (userData: {
    name: string;
    email: string;
    password: string;
    role: 'buyer' | 'artisan';
  }): Promise<{ user: User; token: string }> => {
    const response = await apiCall<{ user: User; token: string }>('POST', '/api/auth/register', userData);
    
    // Store token and user data
    localStorage.setItem('authToken', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    
    return response;
  },

  // Logout
  logout: async (): Promise<void> => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    await apiCall('POST', '/api/auth/logout');
  },

  // Get current user
  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('authToken');
  },
};

// Health check API
export const healthAPI = {
  // Check API health
  checkHealth: async (): Promise<any> => {
    return apiCall('GET', '/api/health');
  },

  // Check service health
  checkServices: async (): Promise<any> => {
    return apiCall('GET', '/api/health/services');
  },
};

// Export all APIs
export default {
  product: productAPI,
  search: searchAPI,
  artisan: artisanAPI,
  aiStory: aiStoryAPI,
  image: imageAPI,
  recommendation: recommendationAPI,
  stories: storiesAPI,
  user: userAPI,
  auth: authAPI,
  health: healthAPI,
};