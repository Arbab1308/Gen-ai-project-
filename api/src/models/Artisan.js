const mongoose = require('mongoose');

const artisanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Artisan name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    trim: true
  },
  craft: {
    type: String,
    required: [true, 'Craft type is required'],
    trim: true
  },
  specializations: [{
    type: String,
    trim: true
  }],
  yearsOfExperience: {
    type: Number,
    min: 0,
    default: 0
  },
  location: {
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  biography: {
    type: String,
    maxlength: 2000
  },
  culturalBackground: {
    type: String,
    maxlength: 500
  },
  techniques: [{
    type: String,
    trim: true
  }],
  languages: [{
    type: String,
    trim: true
  }],
  profileImage: {
    type: String, // URL to image
    default: null
  },
  gallery: [{
    image: String, // URL to image
    caption: String,
    craftType: String
  }],
  socialMedia: {
    facebook: String,
    instagram: String,
    twitter: String,
    website: String
  },
  achievements: [{
    title: String,
    year: Number,
    description: String
  }],
  certifications: [{
    name: String,
    issuer: String,
    year: Number,
    verificationId: String
  }],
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
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
artisanSchema.index({ craft: 1 });
artisanSchema.index({ 'location.city': 1, 'location.country': 1 });
artisanSchema.index({ isActive: 1, isVerified: 1 });
artisanSchema.index({ averageRating: -1 });

// Virtual for full name (if needed for display purposes)
artisanSchema.virtual('displayName').get(function() {
  return this.name;
});

// Method to update last active time
artisanSchema.methods.updateLastActive = function() {
  this.lastActive = new Date();
  return this.save();
};

// Method to calculate and update average rating
artisanSchema.methods.updateAverageRating = async function() {
  const Product = mongoose.model('Product');
  const products = await Product.find({ artisanId: this._id });
  
  if (products.length === 0) {
    this.averageRating = 0;
    this.totalReviews = 0;
  } else {
    const totalRating = products.reduce((sum, product) => sum + (product.averageRating * product.totalReviews), 0);
    const totalReviews = products.reduce((sum, product) => sum + product.totalReviews, 0);
    
    this.averageRating = totalReviews > 0 ? totalRating / totalReviews : 0;
    this.totalReviews = totalReviews;
  }
  
  return this.save();
};

module.exports = mongoose.model('Artisan', artisanSchema);