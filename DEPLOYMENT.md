# Paluwagan Connect - Deployment Guide

This document provides instructions for setting up the development environment, running the application using Docker, and deploying to production.

## Local Development Setup

### Prerequisites
- Node.js (v20 or higher)
- npm (v10 or higher)
- Docker and Docker Compose

### Step 1: Environment Configuration
Copy the example environment file and update the values:
```bash
cp .env.example .env
```

### Step 2: Install Dependencies
```bash
npm install --legacy-peer-deps
```

### Step 3: Run with Docker Compose
To start the entire stack (API, PostgreSQL, Redis):
```bash
docker compose up -d
```
The API will be available at `http://localhost:3001`.

### Step 4: Database Migrations
(To be implemented in Sprint 1)
```bash
npm run migrate
```

## Running Tests
To run the test suite:
```bash
npm test
```

## Linting
To check for code style issues:
```bash
npm run lint
```

## Production Deployment

### CI/CD Pipeline
Every push to `main` or `develop` branches triggers the GitHub Actions CI pipeline which runs:
1. Linting
2. Unit and Integration Tests
3. Docker Build validation

### Manual Deployment Steps
1. Build the production image:
   ```bash
   docker build -t paluwagan-connect-api:latest .
   ```
2. Push to your container registry.
3. Update the environment variables on the production server.
4. Pull the latest image and restart the container:
   ```bash
   docker compose up -d --pull always
   ```

### Rollback Procedure
If a deployment fails:
1. Identify the previous stable image tag.
2. Revert the image tag in your deployment configuration.
3. Redeploy:
   ```bash
   docker compose up -d
   ```
4. Verify system health via the `/api/health` endpoint.
