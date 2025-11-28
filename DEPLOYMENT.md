// DEPLOYMENT.md

# SiteBinder - Deployment Guide

## Production Ready Checklist

- [x] TypeScript enabled for type safety
- [x] Environment variables configured
- [x] Security headers implemented
- [x] Error handling and validation
- [x] Performance optimizations
- [x] Auth infrastructure ready
- [ ] PDF generation service configured
- [ ] Rate limiting implemented
- [ ] Monitoring and logging setup
- [ ] Database configured (if needed)

## Deployment Platforms

### 1. Vercel (Recommended - Next.js Creator)

#### Advantages
- Zero-config deployment
- Automatic HTTPS
- Global CDN
- Serverless functions
- Free tier available

#### Steps

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Create Vercel Account**
   - Go to [vercel.com](https://vercel.com)
   - Sign up with GitHub

3. **Import Project**
   - Click "New Project"
   - Select your GitHub repository
   - Click "Import"

4. **Configure Environment Variables**
   ```
   NEXT_PUBLIC_API_BASE_URL=https://your-domain.vercel.app
   PUPPETEER_TIMEOUT=30000
   PDFSHIFT_API_KEY=your_api_key (if using PDFShift)
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete

6. **Domain Setup**
   - Go to Settings > Domains
   - Add your custom domain

#### Environment Setup for PDF Generation

For Vercel with Puppeteer:

```bash
npm install @sparticuz/chromium puppeteer-core
```

Update API route:

```typescript
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';

export async function POST(request: NextRequest) {
  const browser = await puppeteer.launch({
    args: chromium.args,
    defaultViewport: chromium.defaultViewport,
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
  });
  
  // ... rest of implementation
}
```

**OR** Use PDFShift (Recommended):

```typescript
const response = await fetch('https://api.pdfshift.io/v2/convert', {
  method: 'POST',
  headers: {
    'Authorization': `Basic ${Buffer.from(`api:${process.env.PDFSHIFT_API_KEY}`).toString('base64')}`,
  },
  body: JSON.stringify({ source: { url } }),
});
```

### 2. Docker + Cloud Run (Google Cloud)

#### Benefits
- Container-based deployment
- Auto-scaling
- Pay-per-use pricing
- Easy local testing

#### Steps

1. **Create Dockerfile**
   ```dockerfile
   FROM node:18-alpine

   WORKDIR /app

   COPY package*.json ./
   RUN npm ci --only=production

   COPY .next ./.next
   COPY public ./public

   EXPOSE 3000

   CMD ["npm", "start"]
   ```

2. **Build Docker Image**
   ```bash
   docker build -t sitebinder:latest .
   ```

3. **Test Locally**
   ```bash
   docker run -p 3000:3000 sitebinder:latest
   ```

4. **Push to Google Container Registry**
   ```bash
   docker tag sitebinder:latest gcr.io/PROJECT_ID/sitebinder:latest
   docker push gcr.io/PROJECT_ID/sitebinder:latest
   ```

5. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy sitebinder \
     --image gcr.io/PROJECT_ID/sitebinder:latest \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars NEXT_PUBLIC_API_BASE_URL=https://your-cloud-run-url
   ```

### 3. AWS

#### Option A: Amplify (Recommended for Next.js)

1. **Create Amplify App**
   ```bash
   amplify init
   ```

2. **Configure Build Settings**
   - Framework: Next.js
   - Build command: `npm run build`
   - Start command: `npm start`

3. **Set Environment Variables**
   ```
   NEXT_PUBLIC_API_BASE_URL=https://your-amplify-url
   ```

4. **Deploy**
   ```bash
   amplify publish
   ```

#### Option B: ECS + Fargate

```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name sitebinder

# Create task definition
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster sitebinder \
  --service-name sitebinder-service \
  --task-definition sitebinder:1 \
  --desired-count 2
```

### 4. Self-Hosted (VPS)

#### Using DigitalOcean

1. **Create Droplet**
   - Choose Ubuntu 22.04
   - Size: 2GB RAM minimum
   - Add SSH key

2. **Connect and Setup**
   ```bash
   ssh root@YOUR_SERVER_IP

   # Update system
   apt update && apt upgrade -y

   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   apt install -y nodejs

   # Install Git
   apt install -y git
   ```

3. **Clone and Deploy**
   ```bash
   git clone https://github.com/vbpahuja/SiteBinder.git
   cd SiteBinder
   npm install
   npm run build
   ```

4. **Setup PM2 (Process Manager)**
   ```bash
   npm install -g pm2
   pm2 start "npm start" --name "sitebinder"
   pm2 startup
   pm2 save
   ```

5. **Setup Nginx Reverse Proxy**
   ```nginx
   server {
     listen 80;
     server_name your-domain.com;

     location / {
       proxy_pass http://localhost:3000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
       proxy_set_header Host $host;
       proxy_cache_bypass $http_upgrade;
     }
   }
   ```

6. **Setup SSL (Let's Encrypt)**
   ```bash
   apt install -y certbot python3-certbot-nginx
   certbot certonly --nginx -d your-domain.com
   ```

## Database Setup (For User Accounts)

### PostgreSQL

```bash
# Install
sudo apt install postgresql postgresql-contrib

# Create database
sudo -u postgres createdb sitebinder

# Connect
psql -U postgres -d sitebinder
```

**Environment Variables:**
```
DATABASE_URL=postgresql://user:password@localhost/sitebinder
```

### MongoDB

```bash
# Using Docker
docker run -d \
  --name sitebinder-mongo \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo

# Environment Variable
MONGODB_URI=mongodb://admin:password@localhost:27017/sitebinder
```

## CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Install dependencies
        run: npm install

      - name: Run type check
        run: npm run type-check

      - name: Build
        run: npm run build

      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### GitLab CI

Create `.gitlab-ci.yml`:

```yaml
stages:
  - build
  - deploy

build:
  stage: build
  image: node:18-alpine
  script:
    - npm install
    - npm run build
  artifacts:
    paths:
      - .next
      - node_modules

deploy:
  stage: deploy
  image: node:18-alpine
  script:
    - npm install -g vercel
    - vercel --prod --token $VERCEL_TOKEN
  only:
    - main
```

## Performance Optimization

### 1. Enable Compression
```typescript
// next.config.js
module.exports = {
  compress: true,
};
```

### 2. Enable Image Optimization
```typescript
// next.config.js
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
};
```

### 3. Add Caching Headers
```typescript
// src/app/api/convert/route.ts
response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
```

## Monitoring and Logging

### Sentry (Error Tracking)

```bash
npm install @sentry/nextjs
```

Initialize in `sentry.client.config.ts`:

```typescript
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
});
```

### Datadog (Monitoring)

```typescript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  applicationId: 'YOUR_APPLICATION_ID',
  clientToken: 'YOUR_CLIENT_TOKEN',
  site: 'datadoghq.com',
  service: 'sitebinder',
  env: process.env.NODE_ENV,
});
```

### Winston (Logging)

```bash
npm install winston
```

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

## Health Checks

Add health check endpoint:

```typescript
// src/app/api/health/route.ts
export async function GET() {
  return Response.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
}
```

Configure in deployment platform to monitor `/api/health`.

## Scaling Strategies

### Horizontal Scaling
- Deploy multiple instances behind load balancer
- Use CDN for static assets
- Separate API servers if needed

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Optimize database queries
- Implement caching layer (Redis)

### PDF Generation Scaling
- Use external service (PDFShift, Pdfcrowd)
- Implement job queue (Bull, RQ)
- Use serverless functions for processing

## Backup Strategy

### Database Backups
```bash
# PostgreSQL
pg_dump sitebinder > backup.sql

# MongoDB
mongodump --db sitebinder --out backup/
```

### Automated Backups
```bash
# S3 backup script
aws s3 cp backup.sql s3://your-bucket/backups/backup-$(date +%Y%m%d).sql
```

## Post-Deployment

1. **Test Application**
   - Verify all features work
   - Test API endpoints
   - Check error handling

2. **Set Up Monitoring**
   - Configure error tracking
   - Set up performance monitoring
   - Enable logs aggregation

3. **Configure Alerts**
   - Error rate threshold
   - Response time threshold
   - Uptime monitoring

4. **Plan Maintenance**
   - Scheduled backups
   - Regular updates
   - Security patches

5. **Document Deployment**
   - Keep runbooks updated
   - Document emergency procedures
   - Note all configuration details

## Troubleshooting

### Build Fails
```bash
# Clear build cache
rm -rf .next out

# Rebuild
npm run build
```

### Out of Memory
- Increase server memory
- Optimize PDF generation
- Use streaming responses

### High Latency
- Enable compression
- Use CDN
- Optimize database queries
- Consider regional deployment

---

**Last Updated:** November 2025
