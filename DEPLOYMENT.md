# Deployment Guide - Paluwagan Connect

## Prerequisites
- Docker and Docker Compose
- Access to production/staging environment (DO/AWS)
- Environment variables configured in `.env`

## Local Development
```bash
docker-compose up --build
```

## Staging/Production Deployment
1. **Prepare Environment**: Ensure `.env` file is updated with production credentials.
2. **Build and Deploy**:
   ```bash
   docker-compose -f docker-compose.yml up -d --build
   ```
3. **Verify**: Check `/api/health` endpoint and logs.

## Rollback Procedure
If a deployment fails or is unstable:

1. **Identify Stable Version**: Find the last known stable Git commit or Docker image tag.
2. **Rollback Code**:
   ```bash
   git checkout <stable-commit-hash>
   ```
3. **Redeploy**:
   ```bash
   docker-compose up -d --build
   ```
4. **Database Rollback** (if necessary):
   - Migrations should ideally be backward-compatible.
   - If a migration caused issues, run the down migration (if supported by the migration tool).
   - *Note: Paluwagan Connect uses node-pg-migrate. Use `npm run migrate down` if available.*

## Secure Defaults
- JWT secrets must be changed from the default.
- Database passwords must be strong and not stored in version control.
- CORS is enabled by default but should be restricted to the frontend domain in production.
- Docker images are based on `node:20-slim` to reduce attack surface.
