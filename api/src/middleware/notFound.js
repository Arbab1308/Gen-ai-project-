const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    availableEndpoints: {
      '/': 'API information',
      '/health': 'Health check',
      '/api/auth': 'Authentication endpoints',
      '/api/artisans': 'Artisan management',
      '/api/products': 'Product catalog',
      '/api/ai': 'AI content generation'
    }
  });
};

module.exports = notFound;