const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('express-async-errors');
require('dotenv').config();

const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

// Import routes
const artisanRoutes = require('./routes/artisan');
const productRoutes = require('./routes/product');
const aiRoutes = require('./routes/ai');
const authRoutes = require('./routes/auth');
const strategyRoutes = require('./routes/strategy');
const languageRoutes = require('./routes/language');

const app = express();

// Connect to database
connectDB();

// Security middleware
app.use(helmet());
app.use(compression());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOWMS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Logging
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Village Marketplace API',
    version: '1.0.0'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/artisans', artisanRoutes);
app.use('/api/products', productRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/strategy', strategyRoutes);
app.use('/api/language', languageRoutes);

// Welcome endpoint
app.get('/', (req, res) => {
  res.json({
    message: '🏛️ Welcome to Village Marketplace API',
    description: 'Empowering traditional artisans with AI-powered storytelling and digital marketing tools',
    version: '1.0.0',
    endpoints: {
      '/health': 'Health check',
      '/api/auth': 'Authentication endpoints',
      '/api/artisans': 'Artisan management',
      '/api/products': 'Product catalog',
      '/api/ai': 'AI content generation',
      '/api/strategy': 'Business strategies and marketplace guidance',
      '/api/language': 'Multi-language support and content generation'
    },
    features: [
      'AI-powered product descriptions',
      'Cultural storytelling',
      'Social media content generation',
      'Artisan profile management',
      'Traditional craft preservation'
    ]
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Village Marketplace API is running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🎨 API docs: http://localhost:${PORT}/`);
});

module.exports = app;