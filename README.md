# Paluwagan Connect API

Backend API for Paluwagan Connect - a secure, transparent, and community-driven platform for rotating savings circles in the Philippines.

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Migrations:** node-pg-migrate
- **Auth:** JWT (RS256 planned)
- **Validation:** express-validator
- **Testing:** Jest + Supertest

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from `.env.example` and fill in your database credentials:
   ```bash
   cp .env.example .env
   ```

### Database Migrations
To run migrations:
```bash
npm run migrate:up
```

To rollback:
```bash
npm run migrate:down
```

### Running the server
Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### Running Tests
To run the full test suite (integration and unit tests):
```bash
npm test
```

## API Endpoints

### Health
- `GET /api/health` - Check API status

### Auth
- `POST /api/v1/auth/register` - Phone OTP registration stub (validated)
- `POST /api/v1/auth/verify-otp` - OTP verification stub (validated)
- `POST /api/v1/auth/login` - Login stub (validated)
- `GET /api/v1/auth/verification-status` - KYC status stub (JWT protected)
- `GET /api/v1/auth/protected-sample` - Sample SEC-gated route (JWT + SEC check)

## License
ISC
