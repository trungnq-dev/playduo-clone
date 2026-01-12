# PlayerDuo - Backend API

> Backend platform for connecting gamers with professional players

## 📋 Project Overview

A production-ready NestJS backend application inspired by PlayerDuo, featuring:
- User authentication & role-based authorization
- Player profiles & game catalog
- Order management with state machine
- Real payment integration (VNPay/Stripe)
- Wallet system with transactions
- Real-time chat (WebSocket)
- Notification system
- Event-driven architecture

**Purpose:** Portfolio project for Backend Developer (2+ years experience)

## 🛠️ Tech Stack

- **Framework:** NestJS (TypeScript)
- **Database:** PostgreSQL 15
- **ORM:** TypeORM
- **Cache:** Redis 7
- **Validation:** class-validator, class-transformer
- **Authentication:** JWT (passport-jwt)
- **Real-time:** Socket.IO
- **Payment:** VNPay / Stripe
- **Testing:** Jest, Supertest

## 📁 Project Structure

```
src/
├── modules/              # Feature modules (auth, users, orders, etc.)
├── common/
│   ├── decorators/      # Custom decorators
│   ├── filters/         # Exception filters
│   ├── guards/          # Auth guards
│   ├── interceptors/    # Request/response interceptors
│   ├── pipes/           # Validation pipes
│   └── exceptions/      # Custom exception classes
├── config/              # Configuration files
│   ├── configuration.ts # Env config
│   └── typeorm.config.ts # Database config
├── database/
│   ├── migrations/      # TypeORM migrations
│   └── seeds/           # Database seeders
├── app.module.ts
└── main.ts

docs/
└── database-erd.md      # Database schema documentation

plan.md                  # Implementation roadmap
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 15
- Redis >= 7 (optional for development)

### Installation

```bash
# Clone repository
git clone <repo-url>
cd playerduo

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
```

### Database Setup

```bash
# Create database
createdb playerduo

# Run migrations
npm run migration:run
```

### Running the Application

```bash
# Development mode (with watch)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000/api`

## 📚 Database Migrations

```bash
# Generate migration from entities
npm run migration:generate -- src/database/migrations/MigrationName

# Create empty migration
npm run migration:create -- src/database/migrations/MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Show migration status
npm run migration:show
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

## 📖 Documentation

- [Database ERD](./docs/database-erd.md) - Complete database schema
- [Implementation Plan](./plan.md) - 4-week development roadmap
- API Documentation: `http://localhost:3000/api/docs` (Swagger - coming soon)

## 🔑 Environment Variables

See [.env.example](./.env.example) for all available configuration options.

Key variables:
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` - Database connection
- `JWT_SECRET`, `JWT_EXPIRATION` - Authentication
- `REDIS_HOST`, `REDIS_PORT` - Cache & real-time
- `VNPAY_*` - Payment gateway configuration

## 📅 Development Roadmap

See [plan.md](./plan.md) for the complete 4-week implementation plan.

**Current Status:** Day 1 Complete ✅
- [x] Project setup with NestJS
- [x] ConfigModule with environment variables
- [x] ValidationPipe & ExceptionFilter
- [x] TypeORM + PostgreSQL setup
- [x] Database migrations
- [x] ERD documentation

**Next:** Day 2 - Authentication & Authorization

## 🤝 Contributing

This is a portfolio project, but suggestions are welcome!

## 📝 License

UNLICENSED - Private portfolio project

---

**Author:** Your Name  
**Started:** 2026-01-12  
**Status:** 🟢 In Development
