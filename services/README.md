# Backend Services

Microservices architecture built with Node.js and TypeScript.

## Services

- `auth-service` - Authentication and authorization
- `user-service` - User management and profiles
- `product-service` - Product catalog and search
- `order-service` - Order processing and management
- `payment-service` - Payment processing
- `notification-service` - Email and push notifications

## Getting Started

```bash
npm run dev --workspace=services
```

## Technology Stack

- Node.js with TypeScript
- Express.js / Fastify
- PostgreSQL database
- Redis for caching
- GraphQL and REST APIs
- JWT authentication
- Docker containers

## Development

```bash
# Start all services
npm run dev

# Start specific service
npm run dev:auth
npm run dev:user

# Run tests
npm run test

# Build services
npm run build
```

## Architecture

Each service follows clean architecture principles:

- `/src/controllers` - HTTP request handlers
- `/src/services` - Business logic
- `/src/repositories` - Data access layer
- `/src/models` - Data models and types
- `/src/middleware` - Express middleware
- `/src/utils` - Utility functions
