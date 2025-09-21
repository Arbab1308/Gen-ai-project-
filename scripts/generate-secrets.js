#!/usr/bin/env node

/**
 * Village Marketplace - Secrets Generator
 * 
 * This script generates cryptographically secure secrets for the application.
 * Run this script to generate secrets for your .env file.
 * 
 * Usage: node scripts/generate-secrets.js
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class SecretsGenerator {
  constructor() {
    this.secrets = {};
  }

  generateSecret(name, bytes = 64, encoding = 'hex') {
    const secret = crypto.randomBytes(bytes).toString(encoding);
    this.secrets[name] = secret;
    return secret;
  }

  generateSecrets() {
    console.log('🔐 Generating secure secrets for Village Marketplace...\n');

    // JWT Secrets (64 bytes each for maximum security)
    console.log('📝 JWT Configuration:');
    const jwtSecret = this.generateSecret('JWT_SECRET', 64);
    const jwtRefreshSecret = this.generateSecret('JWT_REFRESH_SECRET', 64);
    console.log(`JWT_SECRET=${jwtSecret}`);
    console.log(`JWT_REFRESH_SECRET=${jwtRefreshSecret}\n`);

    // Encryption Keys
    console.log('🔒 Encryption Configuration:');
    const encryptionKey = this.generateSecret('ENCRYPTION_KEY', 32);
    const encryptionIV = this.generateSecret('ENCRYPTION_IV', 16);
    console.log(`ENCRYPTION_KEY=${encryptionKey}`);
    console.log(`ENCRYPTION_IV=${encryptionIV}\n`);

    // Session Secret
    console.log('🍪 Session Configuration:');
    const sessionSecret = this.generateSecret('SESSION_SECRET', 64);
    console.log(`SESSION_SECRET=${sessionSecret}\n`);

    // Database Secrets
    console.log('🗄️  Database Configuration:');
    const mongoPassword = this.generateSecret('MONGODB_PASSWORD', 32, 'base64url').substring(0, 20);
    const redisPassword = this.generateSecret('REDIS_PASSWORD', 32, 'base64url').substring(0, 20);
    console.log(`MONGODB_PASSWORD=${mongoPassword}`);
    console.log(`REDIS_PASSWORD=${redisPassword}\n`);

    // MinIO/S3 Keys
    console.log('📦 Storage Configuration:');
    const minioAccessKey = this.generateSecret('MINIO_ACCESS_KEY', 16, 'base64url').substring(0, 20);
    const minioSecretKey = this.generateSecret('MINIO_SECRET_KEY', 32);
    console.log(`MINIO_ACCESS_KEY=${minioAccessKey}`);
    console.log(`MINIO_SECRET_KEY=${minioSecretKey}\n`);

    // API Keys (examples)
    console.log('🔑 API Keys (examples - replace with real keys):');
    const huggingfaceKey = 'hf_' + this.generateSecret('TEMP', 32, 'base64url').substring(0, 30);
    console.log(`HUGGINGFACE_API_KEY=${huggingfaceKey}\n`);

    return this.secrets;
  }

  generateEnvFile() {
    console.log('📄 Generating .env file with secure defaults...\n');

    const envContent = `# Village Marketplace - Generated Environment File
# Generated on ${new Date().toISOString()}
# 
# ⚠️  IMPORTANT SECURITY NOTES:
# 1. Never commit this file to version control
# 2. Keep these secrets secure and rotate them regularly
# 3. Use different secrets for different environments
# 4. Consider using a secrets management service in production

# =============================================================================
# APPLICATION CONFIGURATION
# =============================================================================
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:3000

# =============================================================================
# SECURITY SECRETS (Generated)
# =============================================================================
JWT_SECRET=${this.secrets.JWT_SECRET}
JWT_REFRESH_SECRET=${this.secrets.JWT_REFRESH_SECRET}
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

ENCRYPTION_KEY=${this.secrets.ENCRYPTION_KEY}
ENCRYPTION_IV=${this.secrets.ENCRYPTION_IV}

SESSION_SECRET=${this.secrets.SESSION_SECRET}
SESSION_MAX_AGE=86400000

# =============================================================================
# DATABASE CONFIGURATION
# =============================================================================
MONGODB_HOST=localhost
MONGODB_PORT=27017
MONGODB_DATABASE=village_marketplace
MONGODB_USERNAME=village_user
MONGODB_PASSWORD=${this.secrets.MONGODB_PASSWORD}

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=${this.secrets.REDIS_PASSWORD}
REDIS_DB=0

# =============================================================================
# EMAIL CONFIGURATION
# =============================================================================
EMAIL_SERVICE=smtp
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=test
SMTP_PASS=test
EMAIL_FROM_ADDRESS=noreply@village-marketplace.local
EMAIL_FROM_NAME=Village Marketplace

# =============================================================================
# STORAGE CONFIGURATION
# =============================================================================
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=${this.secrets.MINIO_ACCESS_KEY}
MINIO_SECRET_KEY=${this.secrets.MINIO_SECRET_KEY}
MINIO_BUCKET_NAME=village-marketplace

# =============================================================================
# SECURITY SETTINGS
# =============================================================================
BCRYPT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME=1800
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# =============================================================================
# LOGGING
# =============================================================================
LOG_LEVEL=info
DEBUG=village-marketplace:*

# =============================================================================
# EXTERNAL SERVICES (Update with real keys)
# =============================================================================
HUGGINGFACE_API_KEY=${this.secrets.TEMP ? 'hf_' + this.secrets.TEMP.substring(0, 30) : 'your_huggingface_api_key'}

# Payment Processing (Replace with real keys)
# STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
# STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
`;

    return envContent;
  }

  saveEnvFile(content) {
    const envPath = path.join(__dirname, '..', '.env');
    const envExists = fs.existsSync(envPath);

    if (envExists) {
      console.log('⚠️  .env file already exists!');
      console.log('   To prevent overwriting your existing configuration,');
      console.log('   the new configuration will be saved as .env.generated');
      console.log('   Review and merge the configurations manually.\n');
      
      fs.writeFileSync(path.join(__dirname, '..', '.env.generated'), content);
      console.log('✅ Secrets saved to .env.generated');
    } else {
      fs.writeFileSync(envPath, content);
      console.log('✅ Secrets saved to .env');
    }
  }

  displaySecurityWarning() {
    console.log('\n' + '='.repeat(70));
    console.log('🚨 SECURITY WARNINGS:');
    console.log('='.repeat(70));
    console.log('1. Keep these secrets secure and never share them publicly');
    console.log('2. Use different secrets for different environments');
    console.log('3. Rotate secrets regularly (at least every 90 days)');
    console.log('4. Consider using a secrets management service in production');
    console.log('5. Never commit .env files to version control');
    console.log('6. Use strong, unique passwords for all services');
    console.log('7. Enable 2FA on all external service accounts');
    console.log('='.repeat(70) + '\n');
  }

  run() {
    try {
      console.log('🏰 Village Marketplace - Secrets Generator\n');
      
      this.generateSecrets();
      const envContent = this.generateEnvFile();
      this.saveEnvFile(envContent);
      this.displaySecurityWarning();
      
      console.log('🎉 Secrets generation completed successfully!');
      console.log('📝 Next steps:');
      console.log('   1. Review the generated .env file');
      console.log('   2. Update database connection details');
      console.log('   3. Configure email service settings');
      console.log('   4. Add real API keys for external services');
      console.log('   5. Test your application with the new configuration\n');
      
    } catch (error) {
      console.error('❌ Error generating secrets:', error.message);
      process.exit(1);
    }
  }
}

// Utility functions for manual secret generation
function generateJWTSecret() {
  return crypto.randomBytes(64).toString('hex');
}

function generateEncryptionKey() {
  return crypto.randomBytes(32).toString('hex');
}

function generateEncryptionIV() {
  return crypto.randomBytes(16).toString('hex');
}

function generatePassword(length = 20) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SecretsGenerator,
    generateJWTSecret,
    generateEncryptionKey,
    generateEncryptionIV,
    generatePassword
  };
}

// Run if executed directly
if (require.main === module) {
  const generator = new SecretsGenerator();
  generator.run();
}