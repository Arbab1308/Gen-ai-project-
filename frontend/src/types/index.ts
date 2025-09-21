// Product Types
export interface Product {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  price: number;
  currency: string;
  category: string;
  subcategory?: string;
  materials: string[];
  techniques: string[];
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
    weight?: number;
  };
  colors: string[];
  tags: string[];
  seoKeywords: string[];
  images: ProductImage[];
  artisan: {
    id: string;
    name: string;
  };
  availability: {
    inStock: boolean;
    quantity: number;
    madeToOrder: boolean;
    leadTime?: string;
  };
  shipping: {
    weight?: number;
    dimensions?: any;
    locations: string[];
  };
  metadata: {
    featured: boolean;
    promoted: boolean;
    handpicked: boolean;
    sustainabilityScore: number;
    craftingTime?: string;
    difficultyLevel?: string;
  };
  analytics: {
    views: number;
    likes: number;
    purchases: number;
    shares: number;
    conversionRate: number;
  };
  aiEnhanced: {
    contentGenerated: boolean;
    imagesEnhanced: boolean;
    tagsGenerated: boolean;
    seoOptimized: boolean;
  };
  status: string;
  createdAt: Date;
  updatedAt: Date;
  relevanceScore?: number;
  similarity?: number;
}

export interface ProductImage {
  original: string;
  enhanced?: any;
  thumbnail?: any;
  metadata?: any;
}

// Artisan Types
export interface Artisan {
  id: string;
  name: string;
  bio: string;
  specialties: string[];
  location: {
    city?: string;
    country?: string;
  };
  experience: string;
  techniques: string[];
  materials: string[];
  profileImage?: string;
  portfolioImages?: string[];
  awards?: Award[];
  story?: string;
  portfolioCount: number;
  awardsCount: number;
  indexedAt: string;
  type: string;
}

export interface Award {
  title: string;
  year: number;
  organization: string;
}

// Story Types
export interface Story {
  id: string;
  title: string;
  content: string;
  author?: {
    name: string;
    id: string;
  };
  category: string;
  tags: string[];
  images?: string[];
  relatedProducts?: string[];
  relatedProductsCount: number;
  publishedAt: string;
  indexedAt: string;
  type: string;
}

// Search Types
export interface SearchQuery {
  text?: string;
  image?: string;
  type?: 'all' | 'products' | 'artisans' | 'stories';
  filters?: SearchFilters;
  limit?: number;
  offset?: number;
  userId?: string;
}

export interface SearchFilters {
  category?: string;
  subcategory?: string;
  priceMin?: number;
  priceMax?: number;
  materials?: string[];
  techniques?: string[];
  artisan?: string;
  region?: string;
  style?: string;
  inStock?: boolean;
  featured?: boolean;
}

export interface SearchResult {
  query: SearchQuery;
  results: (Product | Artisan | Story)[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
  facets: SearchFacets;
  suggestions: string[];
  searchTime: number;
  timestamp: string;
}

export interface SearchFacets {
  categories: FacetItem[];
  materials: FacetItem[];
  regions: FacetItem[];
  styles: FacetItem[];
  priceRanges: FacetItem[];
  types: FacetItem[];
}

export interface FacetItem {
  value: string;
  count: number;
}

// Recommendation Types
export interface Recommendation {
  productId: string;
  score: number;
  reasons: string[];
  algorithm: string;
  category?: string;
  explanation: {
    primary: string;
    algorithm: string;
    confidence: number;
    reasons: string[];
  };
}

// AI Story Generation Types
export interface StoryGenerationPrompt {
  title: string;
  category: string;
  materials?: string;
  techniques?: string;
  artisanName?: string;
  price?: number;
  features?: string[];
}

export interface StoryGenerationOptions {
  tone?: 'professional' | 'casual' | 'engaging' | 'poetic';
  length?: 'short' | 'medium' | 'long';
  includeFeatures?: boolean;
  includeMaterials?: boolean;
  includeArtisan?: boolean;
  targetAudience?: 'general' | 'collectors' | 'gift_buyers';
}

export interface AIGeneratedContent {
  description?: string;
  shortDescription?: string;
  tags?: string[];
  seoKeywords?: string[];
  socialMediaPost?: string;
  instagramCaption?: string;
  facebookPost?: string;
  twitterPost?: string;
}

// Image Enhancement Types
export interface ImageEnhancementOptions {
  preset?: 'auto' | 'hero' | 'thumbnail' | 'social' | 'print';
  customEnhancements?: any;
  outputFormats?: string[];
  generateThumbnail?: boolean;
  generateSocial?: boolean;
  addWatermark?: boolean;
  removeBackground?: boolean;
  watermarkOptions?: {
    text?: string;
    position?: string;
    opacity?: number;
    fontSize?: number;
    color?: string;
  };
}

export interface ImageEnhancementResult {
  original: {
    path: string;
    metadata: any;
  };
  enhanced: Record<string, any>;
  thumbnail?: any;
  social?: any;
  processingTime: number;
}

// Gallery Types
export interface Gallery {
  id: string;
  title: string;
  description: string;
  template: GalleryTemplate;
  images: GalleryImage[];
  createdAt: string;
  stats: {
    totalImages: number;
    templateUsed: string;
  };
}

export interface GalleryTemplate {
  name: string;
  description: string;
  layout: string;
  columns: number;
  spacing: number;
  showTitles: boolean;
  showDescriptions: boolean;
  background: string;
  borderRadius: number;
  shadow: string;
}

export interface GalleryImage {
  id: number;
  original: string;
  gallery: string;
  metadata: any;
  title: string;
  description: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'buyer' | 'artisan' | 'admin';
  profileImage?: string;
  preferences?: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreferences {
  categories: string[];
  materials: string[];
  priceRange: {
    min: number;
    max: number;
  };
  notifications: {
    email: boolean;
    push: boolean;
    newProducts: boolean;
    recommendations: boolean;
  };
}

// Form Types
export interface ProductForm {
  title: string;
  description?: string;
  price: number;
  category: string;
  subcategory?: string;
  materials: string[];
  techniques: string[];
  images?: File[];
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
    weight?: number;
  };
  colors: string[];
  quantity: number;
  madeToOrder: boolean;
  leadTime?: string;
  craftingTime?: string;
  difficultyLevel?: string;
}

export interface ArtisanForm {
  name: string;
  bio: string;
  specialties: string[];
  location: {
    city?: string;
    country?: string;
  };
  experience: string;
  techniques: string[];
  materials: string[];
  profileImage?: File;
  portfolioImages?: File[];
  story?: string;
}

// Component Props Types
export interface ProductCardProps {
  product: Product;
  onProductClick?: (product: Product) => void;
  showArtisan?: boolean;
  showAnalytics?: boolean;
  className?: string;
}

export interface ArtisanCardProps {
  artisan: Artisan;
  onArtisanClick?: (artisan: Artisan) => void;
  showProducts?: boolean;
  className?: string;
}

export interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  showFilters?: boolean;
  filters?: SearchFilters;
  onFiltersChange?: (filters: SearchFilters) => void;
}

// Dashboard Types
export interface DashboardStats {
  totalProducts: number;
  totalViews: number;
  totalSales: number;
  totalEarnings: number;
  recentOrders: Order[];
  popularProducts: Product[];
  analytics: {
    viewsGrowth: number;
    salesGrowth: number;
    earningsGrowth: number;
  };
}

export interface Order {
  id: string;
  productId: string;
  productTitle: string;
  buyerName: string;
  quantity: number;
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  orderDate: Date;
  shippingAddress: Address;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

// Notification Types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

// Error Types
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}

// Loading States
export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
  lastUpdated?: Date;
}

// Category Types
export interface Category {
  id: string;
  name: string;
  description: string;
  subcategories: string[];
  image?: string;
  productCount?: number;
}

// Analytics Types
export interface ProductAnalytics {
  totalProducts: number;
  totalViews: number;
  totalLikes: number;
  totalPurchases: number;
  categoryDistribution: Array<[string, number]>;
  averagePrice: number;
  topProducts: Array<{
    id: string;
    title: string;
    views: number;
    price: number;
  }>;
  recentProducts: Array<{
    id: string;
    title: string;
    createdAt: Date;
    price: number;
  }>;
  lastUpdated: string;
}