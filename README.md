# 🏛️ Village Marketplace - AI-Powered Artisan Platform

> Empowering traditional artisans with AI-powered storytelling and digital marketing tools to preserve cultural heritage while building successful online businesses.

![Project Status](https://img.shields.io/badge/Status-Live%20Demo-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Tech Stack](https://img.shields.io/badge/Tech-React%2BNode.js%2BAI-orange)

## 🌟 Live Demo

- **🌐 Frontend Application**: `http://localhost:5173`
- **🔧 Backend API**: `http://localhost:3001`
- **📚 API Documentation**: `http://localhost:3001/health`

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/Arbab1308/Gen-ai-project-.git
cd village-marketplace

# Start Backend Server
cd api
node complete-server.js

# Start Frontend (in new terminal)
cd web
npm run dev
npm run dev
```

## ✨ Key Features

### 🤖 AI Content Generation
- **Product Descriptions**: AI-generated compelling product descriptions
- **Artisan Stories**: Biographical content highlighting cultural heritage
- **Social Media Content**: Platform-specific marketing content
- **10+ Languages**: Multi-language support including Hindi, Spanish, Bengali, Tamil

### 📈 Business Strategy Tools
- **Marketplace Planning**: Tailored strategies for Etsy, Amazon Handmade, Shopify
- **Business Plan Generation**: Comprehensive business planning assistance
- **Seller Onboarding Guides**: Step-by-step marketplace entry guides
- **Marketing Calendars**: Seasonal marketing strategy planning

### 🌍 Cultural Preservation
- **Heritage Storytelling**: Focus on cultural significance and traditional methods
- **Authentic Narratives**: Preserve and share traditional craft stories
- **Cross-Cultural Bridge**: Connect artisans with global audiences

## 📁 Project Structure

```
village-marketplace/
├── web/                 # 🎨 Next.js Frontend (TypeScript + SSR)
├── services/            # ⚙️  Backend Microservices
├── infra/              # 🏗️  Infrastructure as Code
├── ml/                 # 🤖 ML Models & Pipelines
├── docs/               # 📚 Documentation
└── .github/            # 🔄 CI/CD & Templates
```

## 🛠️ Technology Stack

### Frontend (`/web`)

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety and developer experience
- **TailwindCSS** - Utility-first CSS framework
- **Server-Side Rendering** - SEO optimization

### Backend (`/services`)

- **Node.js/TypeScript** - Runtime and language
- **Express/Fastify** - Web frameworks
- **PostgreSQL** - Primary database
- **Redis** - Caching and sessions
- **GraphQL/REST** - API layers

### Infrastructure (`/infra`)

- **Docker** - Containerization
- **Terraform** - Infrastructure as Code
- **AWS/GCP** - Cloud platform
- **Kubernetes** - Container orchestration

### Machine Learning (`/ml`)

- **Python** - ML runtime
- **TensorFlow/PyTorch** - ML frameworks
- **scikit-learn** - Traditional ML
- **MLOps Pipeline** - Model deployment

## 🧩 Workspaces

This monorepo uses npm workspaces for efficient dependency management and cross-package development.

### Available Commands

```bash
# Root level commands
npm run build          # Build all workspaces
npm run dev            # Start all development servers
npm run test           # Run tests across workspaces
npm run lint           # Lint all code
npm run format         # Format all code

# Workspace-specific commands
npm run build --workspace=web
npm run dev --workspace=services
npm run test --workspace=ml
```

## 🎯 Features

### Core Marketplace Features

- [ ] User authentication and profiles
- [ ] Product listings and search
- [ ] Shopping cart and checkout
- [ ] Order management
- [ ] Payment processing
- [ ] Rating and review system

### AI/ML Enhanced Features

- [ ] Recommendation engine
- [ ] Price optimization
- [ ] Fraud detection
- [ ] Image recognition for listings
- [ ] Demand forecasting

### Community Features

- [ ] Local seller verification
- [ ] Community events
- [ ] Neighborhood-based listings
- [ ] Social features and messaging

## 🚦 Development Workflow

### Branch Strategy

- `main` - Production ready code
- `develop` - Integration branch
- `feature/*` - New features
- `fix/*` - Bug fixes
- `release/*` - Release preparation

### Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(web): add user authentication
fix(api): resolve database connection
docs: update README
```

### Pull Request Process

1. Create feature branch from `develop`
2. Make changes with tests
3. Ensure all checks pass
4. Submit PR with template
5. Code review and approval
6. Merge to `develop`

## 🧪 Testing Strategy

### Test Types

- **Unit Tests** - Component and function testing
- **Integration Tests** - API and database testing
- **E2E Tests** - Full user journey testing
- **Load Tests** - Performance and scalability

### Coverage Goals

- Maintain > 80% code coverage
- Critical paths at 100% coverage
- New features require tests

## 🔧 Development Setup

### Prerequisites

- Node.js (v18+)
- npm or pnpm
- Docker (for local services)
- Git

### Environment Setup

```bash
# Clone and install
git clone <repo-url>
cd village-marketplace
npm install

# Set up environment files
cp .env.example .env.local

# Start local development
npm run dev
```

### IDE Setup

We recommend VS Code with these extensions:

- TypeScript and JavaScript Language Features
- ESLint
- Prettier
- Tailwind CSS IntelliSense

## 📊 Monitoring & Observability

### Application Monitoring

- **Logging** - Structured logging with Winston
- **Metrics** - Prometheus + Grafana
- **Tracing** - Jaeger for distributed tracing
- **Error Tracking** - Sentry integration

### Performance Metrics

- Core Web Vitals monitoring
- API response time tracking
- Database query performance
- ML model inference metrics

## 🚀 Deployment

### Environments

- **Development** - Local development setup
- **Staging** - Pre-production testing
- **Production** - Live application

### CI/CD Pipeline

- Automated testing on PR
- Security scanning
- Build and deploy to staging
- Manual promotion to production

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Getting Help

- 📖 [Documentation](./docs/)
- 🐛 [Issues](https://github.com/your-org/village-marketplace/issues)
- 💬 [Discussions](https://github.com/your-org/village-marketplace/discussions)

## 📄 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Built with ❤️ for local communities worldwide.

---

**Made with TypeScript, tested thoroughly, and ready to scale** 🚀
