# Paluwagan Connect API

Backend API for Paluwagan Connect - a secure, transparent, and community-driven platform for rotating savings circles.

## Tech Stack
- **Runtime:** Node.js (v20)
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Cache:** Redis
- **Containerization:** Docker & Docker Compose
- **CI/CD:** GitHub Actions

## Getting Started

Refer to [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed setup and deployment instructions.

### Quick Start with Docker
```bash
cp .env.example .env
docker compose up -d
```
The API will be available at `http://localhost:3001`.

## Development
```bash
# Install dependencies
npm install --legacy-peer-deps

# Run tests
npm test

# Run linting
npm run lint
```

## API Endpoints

### Health
- `GET /api/health` - Check API status

### Auth
- `POST /api/v1/auth/register` - Phone OTP registration stub
- `POST /api/v1/auth/verify-otp` - OTP verification stub
- `POST /api/v1/auth/login` - Login stub

## License
ISC
