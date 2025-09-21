# Village Marketplace - Development Setup

Free/Open Source alternative to Google Cloud Platform using Docker Compose.

## 🚀 Quick Start

1. **Clone and navigate to project**:
   ```bash
   git clone <repo-url>
   cd village-marketplace
   ```

2. **Start the development stack**:
   ```bash
   # On Windows
   .\dev-start.bat
   
   # On macOS/Linux
   docker compose up --build -d
   ```

3. **Access services**:
   - **API**: http://localhost:4000
   - **Web Frontend**: http://localhost:3000
   - **MinIO Console**: http://localhost:9001 (minioadmin/minioadmin)
   - **RabbitMQ Management**: http://localhost:15672 (guest/guest)
   - **MongoDB**: localhost:27017
   - **Redis**: localhost:6379

## 🏗️ Architecture Overview

### Free/OSS Replacements

| GCP Service | Free Alternative | Purpose |
|-------------|------------------|---------|
| Vertex AI | Hugging Face API | Text/Image generation |
| Cloud Storage | MinIO | Object storage (S3 compatible) |
| Cloud Run | Docker Compose | Container orchestration |
| Cloud SQL | MongoDB Atlas | Database |
| Pub/Sub | RabbitMQ | Message broker |
| Vertex Embeddings | sentence-transformers | Text embeddings |
| Vector Search | FAISS | Similarity search |

### Services Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Frontend  │    │   API Gateway   │    │  Gen Service    │
│   (Next.js)     │◄──►│   (Express)     │◄──►│ (Hugging Face)  │
│   Port: 3000    │    │   Port: 4000    │    │   Port: 5003    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                       │
                                ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Image Processor │    │    MongoDB      │    │     Redis       │
│    (Python)     │    │   Port: 27017   │    │   Port: 6379    │
│   Port: 5002    │    └─────────────────┘    └─────────────────┘
└─────────────────┘                                   │
          │                                          │
          ▼                                          ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ FAISS Service   │    │     MinIO       │    │   RabbitMQ      │
│   (Python)      │    │ Ports: 9000/9001│    │ Ports: 5672/15672│
│   Port: 5001    │    │  (S3 Storage)   │    │ (Message Queue) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Development Workflow

### 1. Infrastructure Only
Start just the infrastructure services for local development:

```bash
# Edit docker-compose.override.yml to disable app services
# Then start
docker compose up -d mongo redis minio rabbitmq
```

### 2. Individual Service Development
Develop services locally while using containerized infrastructure:

```bash
# Start infrastructure
docker compose up -d mongo redis minio rabbitmq

# Develop API locally
cd api
npm install
npm run dev  # Runs on localhost:4000

# Develop web locally  
cd web
npm install
npm run dev  # Runs on localhost:3000
```

### 3. Full Stack Development
Run everything in containers:

```bash
docker compose up --build -d
```

## 🔧 Configuration

### Environment Variables

Copy `.env.dev` to `.env.local` and configure:

**Required for AI features**:
```env
HF_API_KEY=hf_your_hugging_face_token_here
```
Get free token from: https://huggingface.co/settings/tokens

**Database**:
```env
MONGO_URI=mongodb://admin:password@mongo:27017/village_market?authSource=admin
```

**Storage**:
```env
MINIO_ENDPOINT=minio:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
```

### Service Configuration

Each service can be configured independently:

- **API**: `api/.env`
- **Web**: `web/.env.local` 
- **Gen Service**: Uses root `.env.dev`
- **Image Processor**: Uses root `.env.dev`

## 📡 API Endpoints

### Gen Service (Port 5003)
```bash
# Generate product story
curl -X POST http://localhost:5003/gen/story \
  -H "Content-Type: application/json" \
  -d '{
    "image_url": "https://example.com/product.jpg",
    "artisan_input": {
      "name": "Maria Silva",
      "craft": "pottery",
      "experience": "15 years"
    }
  }'

# Generate caption
curl -X POST http://localhost:5003/gen/caption \
  -H "Content-Type: application/json" \
  -d '{
    "image_url": "https://example.com/product.jpg",
    "product_details": {
      "name": "Handmade Vase",
      "description": "Beautiful ceramic vase"
    }
  }'
```

### FAISS Service (Port 5001)
```bash
# Add vector
curl -X POST http://localhost:5001/ann/add \
  -H "Content-Type: application/json" \
  -d '{
    "id": "product_123",
    "vector": [0.1, 0.2, 0.3, ..., 0.384]  // 384 dimensions
  }'

# Query similar vectors
curl -X POST http://localhost:5001/ann/query \
  -H "Content-Type: application/json" \
  -d '{
    "vector": [0.1, 0.2, 0.3, ..., 0.384],
    "k": 10
  }'
```

## 🐛 Troubleshooting

### Common Issues

**Docker not starting**:
```bash
# Check Docker is running
docker info

# Restart Docker Desktop if needed
```

**Services failing to connect**:
```bash
# Check service logs
docker compose logs -f <service-name>

# Check network connectivity
docker compose exec api ping mongo
```

**Port conflicts**:
```bash
# Check what's using ports
netstat -an | findstr :3000
netstat -an | findstr :4000

# Stop conflicting services or change ports in docker-compose.yml
```

**MongoDB connection issues**:
```bash
# Check MongoDB is accessible
docker compose exec mongo mongosh --eval "db.adminCommand('ismaster')"

# Check database initialization
docker compose logs mongo | grep "init-mongo"
```

### Service Health Checks

```bash
# Check all services
docker compose ps

# Individual health checks
curl http://localhost:4000/health      # API
curl http://localhost:5001/health      # FAISS
curl http://localhost:5003/health      # Gen Service
curl http://localhost:5002/health      # Image Processor
```

### Data Persistence

Data is persisted in Docker volumes:
```bash
# List volumes
docker volume ls | grep village

# Backup volume
docker run --rm -v village-marketplace_mongo_data:/data -v $(pwd):/backup alpine tar czf /backup/mongo-backup.tar.gz -C /data .

# Restore volume
docker run --rm -v village-marketplace_mongo_data:/data -v $(pwd):/backup alpine tar xzf /backup/mongo-backup.tar.gz -C /data
```

## 🚀 Deployment Options

### Free Hosting Options

1. **Render**: Free tier with automatic deploys from Git
2. **Railway**: Free tier with databases included
3. **Fly.io**: Free tier with global deployment
4. **Vercel**: Free for frontend (Next.js)
5. **MongoDB Atlas**: Free tier (512MB)

### Deployment with Docker

```bash
# Build production images
docker compose -f docker-compose.yml -f docker-compose.prod.yml build

# Deploy to any Docker-compatible host
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 📊 Monitoring & Logs

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f api

# Tail last 100 lines
docker compose logs --tail=100 -f gen-service
```

### Resource Usage
```bash
# Container stats
docker compose top

# Resource usage
docker stats
```

## 🔐 Security Notes

- Default credentials are for development only
- Change all passwords in production
- Use environment variables for secrets
- Enable authentication on all services
- Use HTTPS in production

## 📚 Next Steps

1. **Set up CI/CD**: GitHub Actions for automated testing and deployment
2. **Add monitoring**: Prometheus + Grafana for metrics
3. **Implement search**: MongoDB Atlas Search or MeiliSearch
4. **Add caching**: Redis for API responses
5. **Scale services**: Kubernetes or Docker Swarm for production

---

**Happy coding!** 🎉