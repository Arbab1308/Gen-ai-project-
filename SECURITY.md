# Security Hardening Guide - Village Marketplace
**Protecting Artisan Data & Platform Integrity**

## 🎯 Security Mission
Protecting local artisans' personal information, product data, and ensuring platform integrity so they can focus on their craft while we keep their data safe.

## 🛡️ Security Implementation Checklist

### ✅ Authentication & Authorization

#### User Account Security
- [ ] **Email Verification Required**: All artisan accounts must verify email addresses
- [ ] **Multi-Factor Authentication**: Optional 2FA for artisans, required for admins  
- [ ] **Password Policy**: Minimum 8 chars, complexity requirements
- [ ] **Account Lockout**: Lock accounts after 5 failed login attempts
- [ ] **Password Reset**: Secure reset flow with time-limited tokens

#### JWT Token Security
```javascript
// JWT Configuration
{
  "accessToken": {
    "expiry": "15m",          // Short-lived access tokens
    "algorithm": "RS256",     // Asymmetric signing
    "issuer": "village-marketplace",
    "audience": "api"
  },
  "refreshToken": {
    "expiry": "7d",           // Rotate weekly
    "secure": true,           // HttpOnly, Secure cookies
    "sameSite": "strict"
  }
}
```

- [ ] **Short Access Token Expiry**: 15-minute access tokens
- [ ] **Refresh Token Rotation**: New refresh token on each use
- [ ] **Secure Cookie Storage**: HttpOnly, Secure, SameSite=Strict
- [ ] **Token Revocation**: Immediate invalidation on logout
- [ ] **Rate Limiting**: Max 10 login attempts per minute per IP

### ✅ Secrets Management

#### Environment Variables & Secrets
- [ ] **No Secrets in Code**: All secrets via environment variables or secret stores
- [ ] **Production Secret Store**: Use Docker Secrets or Kubernetes Secrets
- [ ] **Development Isolation**: Separate .env files, never committed
- [ ] **Secret Rotation**: Monthly rotation of API keys and DB passwords
- [ ] **Least Privilege**: Service accounts with minimal required permissions

```yaml
# Docker Secrets Example
secrets:
  db_password:
    external: true
  jwt_private_key:
    external: true
  hf_api_key:
    external: true

services:
  api:
    secrets:
      - db_password
      - jwt_private_key
```

### ✅ Network Security

#### Container Network Isolation
- [ ] **Private Network**: All services on isolated Docker network
- [ ] **Service-to-Service Communication**: Internal DNS resolution only
- [ ] **Egress Restrictions**: Whitelist external API endpoints only
- [ ] **TLS Everywhere**: HTTPS/TLS for all external communications
- [ ] **Firewall Rules**: Restrict ports - only necessary services exposed

```yaml
# Network Security Configuration
networks:
  village-internal:
    driver: bridge
    internal: true
  village-external:
    driver: bridge

services:
  api:
    networks:
      - village-internal
      - village-external  # Only API gateway needs external access
```

### ✅ Data Protection

#### Database Security
- [ ] **Encryption at Rest**: MongoDB with encryption enabled
- [ ] **Encryption in Transit**: TLS 1.3 for all DB connections
- [ ] **Database Authentication**: Strong passwords, certificate-based auth
- [ ] **Connection Limits**: Max connections per service
- [ ] **Backup Encryption**: Encrypted automated backups

```javascript
// MongoDB Security Configuration
{
  "security": {
    "authentication": "enabled",
    "authorization": "enabled",
    "encryption": {
      "enableEncryption": true,
      "encryptionCipherMode": "AES256-CBC"
    }
  },
  "net": {
    "tls": {
      "mode": "requireTLS",
      "certificateKeyFile": "/certs/mongodb.pem"
    }
  }
}
```

#### File Storage Security (MinIO)
- [ ] **Bucket Encryption**: Server-side encryption enabled
- [ ] **Access Policies**: Strict IAM policies, no public buckets
- [ ] **Presigned URLs**: Time-limited access for uploads/downloads
- [ ] **Virus Scanning**: ClamAV integration for uploaded files
- [ ] **Content Type Validation**: Strict file type checking

### ✅ Application Security

#### API Security
- [ ] **Rate Limiting**: 100 req/min per user, 1000/min per IP
- [ ] **Request Size Limits**: Max 10MB uploads, 1MB JSON payloads
- [ ] **Input Validation**: Strict validation on all inputs
- [ ] **Output Sanitization**: XSS protection on all outputs
- [ ] **CORS Configuration**: Restrictive CORS policy

```javascript
// Security Middleware Configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https://trusted-cdn.com"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://api.village-marketplace.com"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

#### Input Sanitization & Validation
- [ ] **XSS Prevention**: HTML sanitization with DOMPurify
- [ ] **SQL Injection**: Parameterized queries, ORM usage
- [ ] **Command Injection**: Input validation, no shell execution
- [ ] **Path Traversal**: Validate file paths, sandbox uploads
- [ ] **CSRF Protection**: CSRF tokens on state-changing operations

```javascript
// Input Validation Schema
const artisanSchema = {
  name: { type: 'string', maxLength: 100, sanitize: 'html' },
  email: { type: 'email', required: true },
  bio: { type: 'string', maxLength: 1000, sanitize: 'html' },
  location: { type: 'object', required: true },
  products: { type: 'array', maxItems: 50 }
};
```

### ✅ Monitoring & Auditing

#### Security Logging
- [ ] **Authentication Events**: All login attempts, failures, lockouts
- [ ] **Authorization Events**: Permission denials, privilege escalation
- [ ] **Data Access**: PII access, admin actions, bulk operations
- [ ] **System Events**: Service restarts, configuration changes
- [ ] **Security Events**: Rate limiting triggers, suspicious activity

```javascript
// Audit Log Structure
{
  "timestamp": "2024-01-15T10:30:00Z",
  "event_type": "user_login",
  "user_id": "artisan_12345",
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0...",
  "result": "success",
  "metadata": {
    "method": "email_password",
    "session_id": "sess_67890"
  }
}
```

#### Intrusion Detection
- [ ] **Failed Login Monitoring**: Alert on 10+ failed logins
- [ ] **Unusual Access Patterns**: Off-hours access, geo-anomalies
- [ ] **Data Exfiltration**: Large download alerts
- [ ] **Admin Action Monitoring**: All admin actions logged and alerted
- [ ] **System Resource Monitoring**: CPU, memory, disk usage alerts

### ✅ Privacy Protection (Artisan PII)

#### Data Classification
- [ ] **PII Identification**: Name, email, phone, address, payment info
- [ ] **Data Minimization**: Collect only necessary information
- [ ] **Data Retention**: Delete inactive accounts after 2 years
- [ ] **Right to Deletion**: Complete data removal on request
- [ ] **Data Portability**: Export functionality for artisan data

#### Encryption Strategy
```javascript
// PII Encryption Configuration
{
  "sensitive_fields": ["email", "phone", "address", "payment_info"],
  "encryption": {
    "algorithm": "AES-256-GCM",
    "key_rotation": "monthly",
    "field_level": true
  },
  "anonymization": {
    "analytics": "hash_personal_identifiers",
    "logs": "redact_pii"
  }
}
```

## 🚀 Implementation Priority

### Phase 1: Critical Security (Week 1)
1. JWT implementation with short expiry
2. Input validation and sanitization  
3. Rate limiting
4. Basic audit logging
5. Secrets management

### Phase 2: Data Protection (Week 2)
1. Database encryption
2. File storage security
3. PII encryption
4. Backup encryption
5. Network isolation

### Phase 3: Advanced Security (Week 3)
1. Intrusion detection
2. Advanced monitoring
3. Compliance features
4. Security automation
5. Incident response

## 🔧 Security Tools & Libraries

### Authentication & Authorization
```bash
# Node.js packages
npm install jsonwebtoken bcryptjs speakeasy qrcode
npm install passport passport-local passport-jwt
npm install express-rate-limit express-validator
```

### Security Middleware
```bash
# Security headers and protection
npm install helmet cors express-mongo-sanitize
npm install dompurify xss validator
npm install express-brute connect-redis
```

### Monitoring & Logging
```bash
# Security monitoring
npm install winston morgan pino
npm install @sentry/node elastic-apm-node
npm install geoip-lite useragent
```

## 📋 Security Testing Checklist

### Automated Security Tests
- [ ] **OWASP ZAP**: Automated vulnerability scanning
- [ ] **Snyk**: Dependency vulnerability scanning
- [ ] **Trivy**: Container image scanning
- [ ] **ESLint Security**: Static code analysis
- [ ] **Audit CI**: npm audit in CI/CD

### Manual Security Testing
- [ ] **Penetration Testing**: Quarterly pen tests
- [ ] **Social Engineering**: Phishing simulation
- [ ] **Access Control Testing**: Permission boundary testing
- [ ] **Data Leakage Testing**: Information disclosure checks
- [ ] **Business Logic Testing**: Workflow security testing

## 🚨 Incident Response Plan

### Security Incident Response
1. **Detection**: Automated alerts + monitoring
2. **Assessment**: Severity classification (Critical/High/Medium/Low)
3. **Containment**: Isolate affected systems
4. **Investigation**: Root cause analysis
5. **Recovery**: System restoration
6. **Communication**: User notification if PII affected

### Breach Notification
- **Internal**: Immediate team notification
- **Users**: Within 72 hours if PII compromised
- **Authorities**: As required by data protection laws
- **Public**: Transparent communication on status page

## 📚 Security Resources

### Documentation
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [Node.js Security Checklist](https://blog.risingstack.com/node-js-security-checklist/)

### Security Communities
- [OWASP Community](https://owasp.org/)
- [Node.js Security Working Group](https://github.com/nodejs/security-wg)
- [Docker Security Best Practices](https://docs.docker.com/develop/security-best-practices/)

---

**Remember**: Security is not a destination, but a journey. Regular reviews, updates, and vigilance keep our artisan community safe! 🛡️✨