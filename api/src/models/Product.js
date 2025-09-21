const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: 2000
  },
  shortDescription: {
    type: String,
    maxlength: 500
  },
  artisanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Artisan',
    required: [true, 'Artisan ID is required']
  },
  craftType: {
    type: String,
    required: [true, 'Craft type is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Pottery & Ceramics',
      'Textiles & Weaving',
      'Woodworking',
      'Jewelry & Metalwork',
      'Leather Goods',
      'Basketry',
      'Glass Art',
      'Stone Carving',
      'Paper Arts',
      'Painting & Drawing',
      'Sculpture',
      'Home Decor',
      'Fashion Accessories',
      'Toys & Games',
      'Musical Instruments',
      'Other'
    ]
  },
  materials: [{
    type: String,
    trim: true
  }],
  techniques: [{
    type: String,
    trim: true
  }],
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    unit: {
      type: String,
      enum: ['cm', 'inch', 'mm', 'm'],
      default: 'cm'
    }
  },
  weight: {
    value: Number,
    unit: {
      type: String,
      enum: ['g', 'kg', 'lb', 'oz'],
      default: 'g'
    }
  },
  colors: [{
    type: String,
    trim: true
  }],
  price: {
    amount: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'INR', 'JPY']
    }
  },
  discountPrice: {
    amount: Number,
    currency: String
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    order: {
      type: Number,
      default: 0
    }
  }],
  stock: {
    quantity: {
      type: Number,
      default: 1,
      min: 0
    },
    isUnlimited: {
      type: Boolean,
      default: false
    },
    restockDate: Date
  },
  customizable: {
    type: Boolean,
    default: false
  },
  customizationOptions: [{
    type: String,
    trim: true
  }],
  timeToCreate: {
    value: Number,
    unit: {
      type: String,
      enum: ['hours', 'days', 'weeks', 'months'],
      default: 'days'
    }
  },
  culturalSignificance: {
    type: String,
    maxlength: 1000
  },
  origin: {
    region: String,
    country: String,
    culturalGroup: String
  },
  story: {
    type: String,
    maxlength: 1500
  },
  tags: [{
    type: String,
    trim: true
  }],
  seoData: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  socialMedia: {
    instagramPost: String,
    facebookPost: String,
    twitterPost: String
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  reviews: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    userName: String,
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    isVerifiedPurchase: {
      type: Boolean,
      default: false
    }
  }],
  featured: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'sold', 'archived'],
    default: 'active'
  },
  views: {
    type: Number,
    default: 0
  },
  favorites: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
productSchema.index({ artisanId: 1 });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ craftType: 1 });
productSchema.index({ 'price.amount': 1 });
productSchema.index({ featured: -1, averageRating: -1 });
productSchema.index({ tags: 1 });
productSchema.index({ createdAt: -1 });

// Virtual for primary image
productSchema.virtual('primaryImage').get(function() {
  if (this.images && this.images.length > 0) {
    const primaryImg = this.images.find(img => img.isPrimary);
    return primaryImg || this.images[0];
  }
  return null;
});

// Method to add review and update rating
productSchema.methods.addReview = function(review) {
  this.reviews.push(review);
  
  // Recalculate average rating
  const totalRating = this.reviews.reduce((sum, r) => sum + r.rating, 0);
  this.averageRating = totalRating / this.reviews.length;
  this.totalReviews = this.reviews.length;
  
  return this.save();
};

// Method to increment view count
productSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to toggle favorite
productSchema.methods.toggleFavorite = function(increment = true) {
  this.favorites += increment ? 1 : -1;
  this.favorites = Math.max(0, this.favorites);
  return this.save();
};

// Static method to find products by artisan
productSchema.statics.findByArtisan = function(artisanId, options = {}) {
  const query = { artisanId, status: 'active' };
  return this.find(query)
    .populate('artisanId', 'name craft location averageRating')
    .sort(options.sort || { createdAt: -1 })
    .limit(options.limit || 0);
};

// Static method to find featured products
productSchema.statics.findFeatured = function(limit = 10) {
  return this.find({ featured: true, status: 'active' })
    .populate('artisanId', 'name craft location')
    .sort({ averageRating: -1, createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Product', productSchema);