# Village Marketplace API - Security Implementation

A comprehensive, production-ready API for the Village Marketplace platform with enterprise-grade security features.

## 🔒 Security Features Implemented

### Authentication & Authorization
- **JWT Token System**: Access tokens (15 min) and refresh tokens with automatic rotation
- **Password Security**: Bcrypt hashing with salt rounds, strength validation
- **Two-Factor Authentication (2FA)**: TOTP-based with QR codes and backup codes
- **Account Protection**: Failed login tracking, automatic account lockouts
- **Email Verification**: Mandatory email verification with secure tokens
- **Password Reset**: Secure password reset flow with time-limited tokens

### Data Protection
- **PII Encryption**: All sensitive user data encrypted at rest using AES-256
- **Input Sanitization**: Protection against XSS, SQL injection, and NoSQL injection
- **Data Validation**: Comprehensive input validation with express-validator
- **Audit Logging**: Complete audit trail for all security events and data access
- **Secure Cookies**: HTTP-only, secure, SameSite cookies for token storage

### Network Security
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Rate Limiting**: Multi-tier rate limiting (general, auth, uploads, per-user)
- **Request Size Limits**: Protection against large payload attacks
- **Security Headers**: Comprehensive security headers via Helmet.js
- **Content Security Policy**: Strict CSP to prevent XSS attacks

### Infrastructure Security
- **Redis Integration**: Secure session management and rate limiting storage
- **MongoDB Security**: Connection security, query sanitization, transaction support
- **Email Security**: Secure transactional emails with rate limiting and content sanitization
- **Error Handling**: Secure error handling that doesn't leak sensitive information
- **Health Checks**: Comprehensive health monitoring for all services

## 📁 Project Structure

```
api/
├── src/
│   ├── models/
│   │   └── User.js              # User model with encrypted PII
│   ├── services/
│   │   └── authService.js       # Complete authentication service
│   ├── middleware/
│   │   └── security.js          # Security middleware collection
│   ├── utils/
│   │   ├── logger.js            # Security-focused logging with PII redaction
│   │   ├── redisClient.js       # Redis client with security features
│   │   ├── database.js          # MongoDB connection with security monitoring
│   │   └── emailService.js      # Secure email service with templates
│   ├── server.js                # Main server with all routes and security
│   └── package.json             # Dependencies and scripts
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB 4.4+
- Redis 6.0+
- SMTP email service or email provider

### Environment Variables

Create a `.env` file in the `api` directory with the following variables:

```bash
# Application
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_HOST=localhost
MONGODB_PORT=27017
MONGODB_DATABASE=village_marketplace
MONGODB_USERNAME=your_username
MONGODB_PASSWORD=your_password
# OR use connection string
MONGODB_CONNECTION_STRING=mongodb://username:password@host:port/database

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
REDIS_DB=0

# JWT
JWT_SECRET=your_super_secure_jwt_secret_key_here
JWT_REFRESH_SECRET=your_super_secure_refresh_secret_key_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Encryption
ENCRYPTION_KEY=your_32_character_encryption_key_here
ENCRYPTION_IV=your_16_character_iv_here

# Email Configuration
EMAIL_SERVICE=smtp
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
EMAIL_FROM_ADDRESS=noreply@village-marketplace.com
EMAIL_FROM_NAME=Village Marketplace

# Security
BCRYPT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME=1800
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

### Installation

1. **Install Dependencies**
```bash
cd api
npm install
```

2. **Start Development Server**
```bash
npm run dev
```

3. **Start Production Server**
```bash
npm start
```

## 🛡️ API Endpoints

### Public Authentication Routes
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset confirmation

### Protected Routes (Requires Authentication)
- `GET /api/protected/profile` - Get user profile
- `PUT /api/protected/profile` - Update user profile
- `POST /api/protected/2fa/enable` - Enable 2FA
- `POST /api/protected/2fa/verify` - Verify 2FA setup
- `POST /api/protected/2fa/disable` - Disable 2FA
- `POST /api/protected/logout` - User logout

### Verified User Routes (Requires Email Verification)
- `GET /api/protected/verified/products` - Product management

### Admin Routes (Requires Admin Role)
- `GET /api/admin/users` - User management
- `GET /api/admin/system-health` - System health monitoring

### Health Check Routes
- `GET /health/live` - Liveness probe
- `GET /health/ready` - Readiness probe

## 🔧 Security Configuration

### Rate Limiting
- **General API**: 100 requests per 15 minutes
- **Authentication**: 10 requests per 15 minutes
- **Password Reset**: 3 requests per hour
- **File Upload**: 20 requests per hour
- **Per-User**: 50 requests per 15 minutes

### Token Configuration
- **Access Token**: 15 minutes expiry
- **Refresh Token**: 7 days expiry (configurable)
- **Email Verification**: 24 hours expiry
- **Password Reset**: 1 hour expiry

### Account Security
- **Password Requirements**: Minimum 8 characters, complexity validation
- **Failed Login Attempts**: 5 attempts before lockout
- **Account Lockout**: 30 minutes (configurable)
- **2FA**: TOTP-based with backup codes

## 📊 Monitoring & Logging

### Log Files
- `logs/application.log` - General application logs
- `logs/security.log` - Security events and audit trail
- `logs/error.log` - Error logs
- `logs/exceptions.log` - Uncaught exceptions
- `logs/rejections.log` - Unhandled promise rejections

### Security Events Logged
- Authentication attempts (success/failure)
- Authorization failures
- Rate limit exceeded
- Suspicious activity
- Data access events
- Admin actions
- PII access

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Run Security Tests
```bash
npm run test:security
```

### Run Linting
```bash
npm run lint
```

## 🚀 Deployment

### Docker Deployment
Use the provided Docker Compose setup in the project root for local development and testing.

### Production Deployment
1. Set `NODE_ENV=production`
2. Use strong secrets for JWT and encryption
3. Enable SSL/TLS for database and Redis connections
4. Configure proper CORS origins
5. Set up monitoring and alerting
6. Use a production-grade email service
7. Implement proper backup strategies

## 🔄 Next Steps

### Additional Features to Implement
1. **Product Management**: Complete CRUD operations for artisan products
2. **Image Upload**: Secure file upload with virus scanning
3. **Search & Discovery**: Elasticsearch integration for product search
4. **Payment Processing**: Secure payment gateway integration
5. **Order Management**: Complete order lifecycle management
6. **Messaging System**: Secure communication between artisans and customers
7. **Review System**: Product and artisan rating system
8. **Analytics**: Business intelligence and reporting

### Security Enhancements
1. **API Key Management**: For third-party integrations
2. **OAuth Integration**: Social login options
3. **Device Management**: Track and manage user devices
4. **Security Scanning**: Automated vulnerability scanning
5. **Penetration Testing**: Regular security assessments
6. **Compliance**: GDPR, CCPA, and other regulatory compliance

### Performance Optimizations
1. **Caching Strategy**: Redis caching for frequently accessed data
2. **Database Optimization**: Query optimization and indexing
3. **CDN Integration**: For static assets and images
4. **Load Balancing**: Horizontal scaling preparation
5. **Monitoring**: Application Performance Monitoring (APM)

## 📚 Documentation

### API Documentation
Generate API documentation using:
```bash
npm run docs
```

### Security Documentation
Review `SECURITY.md` for detailed security guidelines and best practices.

## 🤝 Contributing

1. Follow security best practices
2. Write comprehensive tests
3. Update documentation
4. Follow code style guidelines
5. Submit security-focused pull requests

## 📞 Support

For security issues or questions, contact the development team or create an issue in the project repository.

---

**Note**: This implementation provides a solid foundation with enterprise-grade security features. Always conduct thorough security testing and reviews before deploying to production environments.