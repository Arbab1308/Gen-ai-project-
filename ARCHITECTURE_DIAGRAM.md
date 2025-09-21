# 🏗️ Village Marketplace - System Architecture Diagrams

## High-Level System Architecture

```mermaid
graph TB
    subgraph "User Layer"
        U1[Traditional Artisan]
        U2[Global Customer] 
        U3[Business Consultant]
        U4[Mobile User]
    end
    
    subgraph "Frontend Layer"
        FE1[React Web App<br/>Port 5173]
        FE2[Mobile PWA]
        FE3[Admin Dashboard]
    end
    
    subgraph "API Gateway"
        AG[Express.js Server<br/>Port 3001]
    end
    
    subgraph "Business Logic Layer"
        BL1[Content Generator]
        BL2[Strategy Planner]
        BL3[Language Processor]
        BL4[Analytics Engine]
    end
    
    subgraph "AI/ML Layer"
        AI1[OpenRouter API]
        AI2[Google Gemini Pro 1.5]
        AI3[Cultural Context AI]
        AI4[Multi-Language AI]
    end
    
    subgraph "Data Layer"
        DB1[(User Profiles)]
        DB2[(Generated Content)]
        DB3[(Analytics Data)]
        DB4[(Cultural Knowledge Base)]
    end
    
    subgraph "External Services"
        EXT1[Marketplace APIs<br/>Etsy, Amazon]
        EXT2[Payment Gateway]
        EXT3[Email Service]
        EXT4[CDN/Storage]
    end
    
    U1 --> FE1
    U2 --> FE1
    U3 --> FE3
    U4 --> FE2
    
    FE1 --> AG
    FE2 --> AG
    FE3 --> AG
    
    AG --> BL1
    AG --> BL2
    AG --> BL3
    AG --> BL4
    
    BL1 --> AI1
    BL2 --> AI2
    BL3 --> AI3
    BL4 --> AI4
    
    AI1 --> AI2
    AI1 --> AI3
    AI1 --> AI4
    
    BL1 --> DB1
    BL2 --> DB2
    BL3 --> DB3
    BL4 --> DB4
    
    AG --> EXT1
    AG --> EXT2
    AG --> EXT3
    AG --> EXT4
```

## Detailed Component Architecture

```mermaid
graph LR
    subgraph "Frontend Components"
        FC1[Dashboard Component]
        FC2[AI Content Studio]
        FC3[Strategy Planner]
        FC4[Language Demo]
        FC5[User Profile]
    end
    
    subgraph "API Endpoints"
        API1[/health]
        API2[/api/languages]
        API3[/api/ai/product-description]
        API4[/api/ai/artisan-story]
        API5[/api/ai/social-media]
        API6[/api/ai/marketplace-plan]
        API7[/api/ai/business-plan]
        API8[/api/ai/language-demo]
    end
    
    subgraph "AI Services"
        AIS1[Content Generation Service]
        AIS2[Translation Service]
        AIS3[Strategy Generation Service]
        AIS4[Cultural Context Service]
    end
    
    FC1 --> API1
    FC2 --> API3
    FC2 --> API4
    FC2 --> API5
    FC3 --> API6
    FC3 --> API7
    FC4 --> API2
    FC4 --> API8
    
    API3 --> AIS1
    API4 --> AIS1
    API5 --> AIS1
    API6 --> AIS3
    API7 --> AIS3
    API8 --> AIS2
    
    AIS1 --> AIS4
    AIS2 --> AIS4
    AIS3 --> AIS4
```

## Data Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant AI_Service
    participant OpenRouter
    
    User->>Frontend: Input product details
    Frontend->>API: POST /api/ai/product-description
    API->>AI_Service: Process request
    AI_Service->>OpenRouter: Generate content
    OpenRouter->>AI_Service: Return AI response
    AI_Service->>API: Formatted content
    API->>Frontend: JSON response
    Frontend->>User: Display generated content
```

## Technology Stack Layers

```mermaid
graph TB
    subgraph "Presentation Layer"
        PL1[React 18 + TypeScript]
        PL2[Tailwind CSS]
        PL3[Lucide Icons]
        PL4[Vite Build Tool]
    end
    
    subgraph "Application Layer"
        AL1[Express.js Server]
        AL2[RESTful API]
        AL3[Middleware Stack]
        AL4[Error Handling]
    end
    
    subgraph "Business Logic Layer"
        BLL1[Content Generation Logic]
        BLL2[Strategy Planning Logic]
        BLL3[Multi-Language Processing]
        BLL4[Cultural Context Analysis]
    end
    
    subgraph "AI Integration Layer"
        AIL1[OpenRouter Client]
        AIL2[Google Gemini Pro 1.5]
        AIL3[Prompt Engineering]
        AIL4[Response Processing]
    end
    
    subgraph "Data Access Layer"
        DAL1[Future Database ORM]
        DAL2[Cache Layer]
        DAL3[File Storage]
        DAL4[Session Management]
    end
    
    PL1 --> AL1
    AL1 --> BLL1
    BLL1 --> AIL1
    AIL1 --> DAL1
```

## Security Architecture

```mermaid
graph TB
    subgraph "Security Layers"
        SEC1[HTTPS/TLS Encryption]
        SEC2[CORS Configuration]
        SEC3[Input Validation]
        SEC4[Rate Limiting]
        SEC5[API Key Management]
        SEC6[Error Sanitization]
    end
    
    subgraph "Authentication Flow"
        AUTH1[User Registration]
        AUTH2[JWT Tokens]
        AUTH3[Session Management]
        AUTH4[Role-Based Access]
    end
    
    subgraph "Data Protection"
        DP1[Environment Variables]
        DP2[Secret Management]
        DP3[Data Encryption]
        DP4[Privacy Controls]
    end
    
    SEC1 --> AUTH1
    SEC2 --> AUTH2
    SEC3 --> DP1
    SEC4 --> DP2
    SEC5 --> DP3
    SEC6 --> AUTH4
```

## Deployment Architecture

```mermaid
graph TB
    subgraph "Development Environment"
        DEV1[Local Development<br/>Vite + Nodemon]
        DEV2[Git Repository]
        DEV3[GitHub Actions CI/CD]
    end
    
    subgraph "Staging Environment"
        STAGE1[Vercel Preview]
        STAGE2[Railway Staging]
        STAGE3[Test Database]
    end
    
    subgraph "Production Environment"
        PROD1[Vercel Production<br/>Frontend CDN]
        PROD2[Railway Production<br/>Backend API]
        PROD3[PostgreSQL Database]
        PROD4[Redis Cache]
    end
    
    subgraph "Monitoring & Analytics"
        MON1[Application Monitoring]
        MON2[Error Tracking]
        MON3[Performance Metrics]
        MON4[User Analytics]
    end
    
    DEV1 --> DEV2
    DEV2 --> DEV3
    DEV3 --> STAGE1
    STAGE1 --> PROD1
    DEV3 --> STAGE2
    STAGE2 --> PROD2
    
    PROD1 --> MON1
    PROD2 --> MON2
    PROD3 --> MON3
    PROD4 --> MON4
```

## Scalability Architecture

```mermaid
graph TB
    subgraph "Load Balancing"
        LB1[CDN Distribution]
        LB2[API Load Balancer]
        LB3[Database Clustering]
    end
    
    subgraph "Caching Strategy"
        CACHE1[Browser Cache]
        CACHE2[CDN Cache]
        CACHE3[API Response Cache]
        CACHE4[Database Query Cache]
    end
    
    subgraph "Auto-scaling"
        AS1[Frontend Auto-scale]
        AS2[API Server Auto-scale]
        AS3[Database Read Replicas]
        AS4[AI Service Queue]
    end
    
    LB1 --> CACHE1
    LB2 --> CACHE3
    LB3 --> CACHE4
    
    CACHE1 --> AS1
    CACHE3 --> AS2
    CACHE4 --> AS3
    AS4 --> AS2
```