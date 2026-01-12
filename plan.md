# PlayerDuo-Inspired Backend Project - Implementation Plan

> **Mục tiêu:** Backend portfolio project cho CV Backend Developer 2+ năm kinh nghiệm
> 
> **Thời gian:** ~4 tuần (26-28 ngày)
> 
> **Ngày bắt đầu:** 2026-01-12
> 
> **Status:** 🟡 Planning

---

## 📋 MỤC LỤC

- [Tổng quan dự án](#tổng-quan-dự-án)
- [Tech Stack](#tech-stack)
- [Database Schema](#database-schema)
- [Roadmap chi tiết](#roadmap-chi-tiết)
- [API Endpoints](#api-endpoints)
- [Testing Strategy](#testing-strategy)
- [Deployment Options](#deployment-options)
- [Progress Tracking](#progress-tracking)

---

## 🎯 TỔNG QUAN DỰ ÁN

### Mô tả
Platform cho phép user thuê player chuyên nghiệp để chơi game, với đầy đủ chức năng:
- Xác thực & phân quyền (User/Player/Admin)
- Đặt đơn & quản lý trạng thái order
- Thanh toán thật (VNPay hoặc alternatives)
- Ví tiền & hoa hồng
- Thông báo realtime
- Chat giữa user & player
- Event-driven architecture

### Giá trị CV
- ✅ **Business Logic phức tạp:** State machine, transaction safety, commission calculation
- ✅ **Payment Integration:** VNPay/Stripe với idempotency
- ✅ **Event-driven:** SNS/SQS hoặc EventEmitter + Queue
- ✅ **Realtime:** WebSocket + Redis Pub/Sub
- ✅ **Production-ready:** Testing, logging, monitoring, security
- ✅ **Cloud Deployment:** AWS/Railway/VPS với CI/CD
- ✅ **API Documentation:** Swagger/OpenAPI
- ✅ **Clean Architecture:** Modules, services, repositories pattern

---

## 🛠️ TECH STACK

### Backend Core
```yaml
Framework: NestJS (TypeScript)
Database: PostgreSQL 15
Cache/Realtime: Redis 7
ORM: TypeORM (hoặc Prisma)
Validation: class-validator, class-transformer
Auth: @nestjs/jwt, passport-jwt
WebSocket: @nestjs/websockets, socket.io
```

### Supporting Services
```yaml
Payment: VNPay / Stripe / PayPal
File Storage: Cloudflare R2 / AWS S3 / Local
Email: AWS SES / Nodemailer
Queue: Bull / AWS SQS
Events: NestJS EventEmitter / AWS SNS
```

### Development Tools
```yaml
Testing: Jest, Supertest
Documentation: Swagger (@nestjs/swagger)
Linting: ESLint, Prettier
Logging: Winston / Pino
Validation: class-validator
```

### Infrastructure
```yaml
Containerization: Docker, Docker Compose
CI/CD: GitHub Actions
Deployment: TBD (AWS / Railway / VPS)
Monitoring: CloudWatch / Sentry
```

---

## 🗄️ DATABASE SCHEMA

### Core Tables

#### users
```sql
id: UUID (PK)
email: VARCHAR(255) UNIQUE NOT NULL
password: VARCHAR(255) NOT NULL (hashed)
username: VARCHAR(100) UNIQUE NOT NULL
role: ENUM('USER', 'PLAYER', 'ADMIN') DEFAULT 'USER'
avatar_url: VARCHAR(500)
is_verified: BOOLEAN DEFAULT FALSE
is_active: BOOLEAN DEFAULT TRUE
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

#### games
```sql
id: UUID (PK)
name: VARCHAR(100) NOT NULL
slug: VARCHAR(100) UNIQUE NOT NULL
icon_url: VARCHAR(500)
description: TEXT
is_active: BOOLEAN DEFAULT TRUE
created_at: TIMESTAMP
```

#### player_profiles
```sql
id: UUID (PK)
user_id: UUID (FK → users.id) UNIQUE
bio: TEXT
hourly_rate: DECIMAL(10,2) NOT NULL (VND)
total_orders: INTEGER DEFAULT 0
rating: DECIMAL(3,2) DEFAULT 0.00 (0-5.00)
total_reviews: INTEGER DEFAULT 0
is_available: BOOLEAN DEFAULT TRUE
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

#### player_games
```sql
id: UUID (PK)
player_id: UUID (FK → player_profiles.id)
game_id: UUID (FK → games.id)
rank: VARCHAR(100)
achievements: TEXT
created_at: TIMESTAMP

UNIQUE(player_id, game_id)
```

#### wallets
```sql
id: UUID (PK)
user_id: UUID (FK → users.id) UNIQUE
balance: DECIMAL(12,2) DEFAULT 0.00 (VND)
locked_balance: DECIMAL(12,2) DEFAULT 0.00 (VND)
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

#### orders
```sql
id: UUID (PK)
order_number: VARCHAR(50) UNIQUE NOT NULL
user_id: UUID (FK → users.id)
player_id: UUID (FK → player_profiles.id)
game_id: UUID (FK → games.id)
hours: INTEGER NOT NULL
price_per_hour: DECIMAL(10,2) NOT NULL
total_amount: DECIMAL(12,2) NOT NULL
platform_commission: DECIMAL(12,2) NOT NULL
player_amount: DECIMAL(12,2) NOT NULL
status: ENUM('PENDING', 'PAID', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REFUNDED')
note: TEXT
created_at: TIMESTAMP
updated_at: TIMESTAMP
completed_at: TIMESTAMP
cancelled_at: TIMESTAMP
```

#### payment_transactions
```sql
id: UUID (PK)
transaction_code: VARCHAR(100) UNIQUE NOT NULL
user_id: UUID (FK → users.id)
order_id: UUID (FK → orders.id) NULLABLE
amount: DECIMAL(12,2) NOT NULL
type: ENUM('TOPUP', 'ORDER_PAYMENT', 'REFUND', 'COMMISSION')
method: ENUM('VNPAY', 'WALLET', 'STRIPE', 'PAYPAL')
status: ENUM('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED')
gateway_response: JSONB
idempotency_key: VARCHAR(255) UNIQUE
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

#### wallet_transactions
```sql
id: UUID (PK)
wallet_id: UUID (FK → wallets.id)
amount: DECIMAL(12,2) NOT NULL (+ or -)
type: ENUM('TOPUP', 'ORDER_LOCK', 'ORDER_DEDUCT', 'ORDER_UNLOCK', 'REFUND', 'EARNING', 'COMMISSION')
reference_id: UUID (order_id or payment_id)
reference_type: VARCHAR(50)
balance_before: DECIMAL(12,2) NOT NULL
balance_after: DECIMAL(12,2) NOT NULL
created_at: TIMESTAMP
```

#### conversations
```sql
id: UUID (PK)
order_id: UUID (FK → orders.id) UNIQUE
user_id: UUID (FK → users.id)
player_id: UUID (FK → player_profiles.user_id)
last_message_at: TIMESTAMP
created_at: TIMESTAMP
```

#### messages
```sql
id: UUID (PK)
conversation_id: UUID (FK → conversations.id)
sender_id: UUID (FK → users.id)
content: TEXT NOT NULL
is_read: BOOLEAN DEFAULT FALSE
created_at: TIMESTAMP

INDEX(conversation_id, created_at)
```

#### notifications
```sql
id: UUID (PK)
user_id: UUID (FK → users.id)
type: VARCHAR(50) NOT NULL
title: VARCHAR(255) NOT NULL
content: TEXT
data: JSONB
is_read: BOOLEAN DEFAULT FALSE
created_at: TIMESTAMP

INDEX(user_id, is_read, created_at)
```

---

## 📅 ROADMAP CHI TIẾT

### **WEEK 1: Core Backend Foundation** 🏗️

#### **Day 1: Project Setup & Database Design** ✅
- [x] Init NestJS project với CLI
- [x] Setup project structure (modules, common, config)
- [x] Configure `ConfigModule` (env variables)
- [x] Setup `ValidationPipe`, `ExceptionFilter`
- [x] Configure Logger (Winston/Pino)
- [x] Setup PostgreSQL + TypeORM
- [x] Create ERD diagram
- [x] Write all database migrations
- [x] **Output:** Clean project structure, DB migrations, ERD diagram

#### **Day 2: Authentication & Authorization**
- [ ] User module (entity, DTOs, repository)
- [ ] Hash password (bcrypt)
- [ ] JWT strategy & auth service
- [ ] Login/Register endpoints
- [ ] Role-based guards (User/Player/Admin)
- [ ] Custom decorators (`@CurrentUser`, `@Roles`)
- [ ] **API:**
  - `POST /auth/register`
  - `POST /auth/login`
  - `GET /auth/profile`
- [ ] **Output:** Working auth system with JWT

#### **Day 3: Error Handling & Testing Setup**
- [ ] Global exception filter
- [ ] Custom exception classes
- [ ] Error response standardization
- [ ] Jest configuration
- [ ] First unit tests (auth service)
- [ ] First integration tests (auth endpoints)
- [ ] **Output:** Error handling framework, test infrastructure

#### **Day 4: Game & Player Module**
- [ ] Game entity, repository, service
- [ ] Player profile entity & relations
- [ ] Player-Game junction table
- [ ] CRUD endpoints for games (admin)
- [ ] Player profile creation/update
- [ ] Player listing with filters (game, availability)
- [ ] **API:**
  - `POST /players/profile` (player role)
  - `PUT /players/profile`
  - `GET /players` (filter by game, rating)
  - `GET /players/:id`
  - `POST /admin/games`
- [ ] **Output:** Player & game management

#### **Day 5: Wallet Module**
- [ ] Wallet entity & repository
- [ ] Wallet transaction entity
- [ ] Wallet service (balance, lock, unlock)
- [ ] Auto-create wallet on user registration
- [ ] Mock topup endpoint (for testing)
- [ ] Transaction history
- [ ] **API:**
  - `GET /wallet/me`
  - `GET /wallet/transactions`
  - `POST /wallet/topup/mock` (dev only)
- [ ] **Output:** Wallet system foundation

#### **Day 6: Order Lifecycle v1**
- [ ] Order entity with state machine
- [ ] Order service (create, state transitions)
- [ ] Lock user wallet on order creation
- [ ] Order validation (player availability, wallet balance)
- [ ] **State Flow:**
  ```
  PENDING → PAID → IN_PROGRESS → COMPLETED
          ↓
      CANCELLED (unlock wallet)
  ```
- [ ] **API:**
  - `POST /orders` (create - lock wallet)
  - `GET /orders/me` (user)
  - `GET /orders/as-player` (player)
  - `PATCH /orders/:id/start` (player)
  - `PATCH /orders/:id/complete` (player)
  - `PATCH /orders/:id/cancel` (user/player)
- [ ] **Output:** Working order system with wallet locking

#### **Day 7: API Documentation**
- [ ] Setup `@nestjs/swagger`
- [ ] Add decorators (`@ApiTags`, `@ApiOperation`, `@ApiResponse`)
- [ ] Document all DTOs with `@ApiProperty`
- [ ] Add authentication to Swagger UI
- [ ] **Output:** `/api/docs` endpoint with full documentation

---

### **WEEK 2: Payment Integration** 💳

#### **Day 8: Payment Research & Design**
- [ ] Research VNPay/Stripe/PayPal integration
- [ ] Design payment flow diagram
- [ ] Design idempotency strategy
- [ ] Create payment module structure
- [ ] **Output:** Payment design document

#### **Day 9: Payment Gateway Integration (VNPay/Stripe)**
- [ ] Payment service setup
- [ ] Generate payment URL/checkout session
- [ ] Environment configuration
- [ ] **API:**
  - `POST /payments/create` (topup or order payment)
- [ ] **Output:** Payment URL generation working

#### **Day 10: Payment Callback & Webhook**
- [ ] Return URL handler (user redirect)
- [ ] IPN/Webhook handler (server notification)
- [ ] Verify signature/checksum
- [ ] Idempotency implementation (prevent double charge)
- [ ] Save raw gateway response
- [ ] **API:**
  - `GET /payments/return` (redirect from gateway)
  - `POST /payments/webhook` (gateway callback)
- [ ] **Output:** Secure payment callback handling

#### **Day 11: Database Transaction Safety**
- [ ] Atomic updates with TypeORM transactions
- [ ] Order payment flow:
  1. Update payment_transaction
  2. Update wallet (deduct from user)
  3. Update order status → PAID
  4. Unlock wallet locked_balance
- [ ] Rollback on any failure
- [ ] **Output:** Transaction-safe payment processing

#### **Day 12: Commission & Player Earnings**
- [ ] Calculate platform commission (e.g., 10%)
- [ ] When order COMPLETED:
  1. Player wallet += player_amount
  2. Platform wallet += commission
  3. Create wallet_transaction records
- [ ] Commission configuration (env/admin)
- [ ] **Output:** Commission system working

#### **Day 13: Refund & Cancellation**
- [ ] Refund service
- [ ] Cancel order logic:
  - If PENDING/PAID → can cancel
  - If IN_PROGRESS → cannot cancel
- [ ] Refund to wallet (not gateway)
- [ ] Update order status → CANCELLED/REFUNDED
- [ ] **API:**
  - `POST /orders/:id/cancel`
- [ ] **Output:** Refund flow working

#### **Day 14: Payment Testing & Hardening**
- [ ] Unit tests for payment service
- [ ] Integration tests for payment flow
- [ ] Test idempotency
- [ ] Test error cases (insufficient balance, invalid signature)
- [ ] Retry logic for webhook failures
- [ ] Logging payment events
- [ ] **Output:** Robust payment system

---

### **WEEK 3: Event-Driven & Realtime** 🔔

#### **Day 15: Domain Events**
- [ ] Setup `@nestjs/event-emitter`
- [ ] Define event classes:
  - `OrderCreatedEvent`
  - `OrderPaidEvent`
  - `OrderStartedEvent`
  - `OrderCompletedEvent`
  - `OrderCancelledEvent`
  - `PaymentSuccessEvent`
  - `MessageReceivedEvent`
- [ ] Emit events from services
- [ ] **Output:** Event system foundation

#### **Day 16: Notification Module**
- [ ] Notification entity & repository
- [ ] Notification service
- [ ] Event listeners:
  - OrderPaidEvent → notify player
  - OrderCompletedEvent → notify user
  - MessageReceivedEvent → notify recipient
- [ ] **API:**
  - `GET /notifications/me`
  - `PATCH /notifications/:id/read`
  - `PATCH /notifications/read-all`
- [ ] **Output:** In-app notifications working

#### **Day 17: Email Notifications (Optional)**
- [ ] Setup Nodemailer / AWS SES
- [ ] Email templates (order paid, completed)
- [ ] Send email on critical events
- [ ] **Output:** Email notification system

#### **Day 18: Queue System (Optional but Recommended)**
- [ ] Setup Bull queue (Redis-based)
- [ ] OR setup AWS SQS
- [ ] Queue jobs:
  - Send notification email
  - Process payment webhook
- [ ] Job retry logic
- [ ] **Output:** Async job processing

#### **Day 19: WebSocket & Chat Design**
- [ ] Setup `@nestjs/websockets`
- [ ] WebSocket gateway
- [ ] Auth middleware for WebSocket
- [ ] Conversation entity & repository
- [ ] Message entity & repository
- [ ] Permission: Only order participants can chat
- [ ] **Output:** WebSocket server + DB schema

#### **Day 20: Chat Implementation**
- [ ] Connect/disconnect handlers
- [ ] Join room by conversation ID
- [ ] Send message (emit to room)
- [ ] Save message to DB
- [ ] Emit notification event
- [ ] **API (WebSocket):**
  - `join-conversation`
  - `send-message`
  - `typing`
- [ ] **HTTP API:**
  - `GET /conversations/me`
  - `GET /conversations/:id/messages`
- [ ] **Output:** Working chat system

#### **Day 21: Redis Pub/Sub (Advanced Chat)**
- [ ] Setup Redis Pub/Sub
- [ ] Multi-instance chat support
- [ ] Publish message to Redis channel
- [ ] Subscribe and broadcast to WebSocket clients
- [ ] **Output:** Scalable realtime chat

---

### **WEEK 4: Production Ready** 🚀

#### **Day 22: Caching Strategy**
- [ ] Setup Redis cache
- [ ] Cache player profiles (TTL 5min)
- [ ] Cache game list (TTL 1hour)
- [ ] Cache invalidation on update
- [ ] `@CacheKey`, `@CacheTTL` decorators
- [ ] **Output:** Performance optimization with cache

#### **Day 23: Rate Limiting & Security**
- [ ] Setup `@nestjs/throttler`
- [ ] Rate limit per IP/user
- [ ] CORS configuration
- [ ] Helmet.js (security headers)
- [ ] Input sanitization
- [ ] SQL injection prevention (TypeORM handles)
- [ ] **Output:** Secured API

#### **Day 24: Logging & Monitoring**
- [ ] Structured logging (JSON format)
- [ ] Request correlation ID
- [ ] Log all payment events
- [ ] Log errors with stack trace
- [ ] Health check endpoint
- [ ] **API:**
  - `GET /health`
  - `GET /health/db`
  - `GET /health/redis`
- [ ] **Output:** Production-grade logging

#### **Day 25: Database Seeding**
- [ ] Seed games (LOL, Valorant, TFT, Dota 2, etc.)
- [ ] Seed admin user
- [ ] Seed 10-20 player profiles
- [ ] Seed sample orders
- [ ] **Command:** `npm run seed`
- [ ] **Output:** Demo data ready

#### **Day 26: Docker & Docker Compose**
- [ ] Create Dockerfile (multi-stage build)
- [ ] Create docker-compose.yml:
  - API service
  - PostgreSQL
  - Redis
  - Nginx (optional)
- [ ] Environment separation (dev/prod)
- [ ] **Output:** Containerized application

#### **Day 27: CI/CD Pipeline**
- [ ] GitHub Actions workflow
- [ ] Steps:
  - Lint & format check
  - Run tests
  - Build Docker image
  - Push to registry (Docker Hub / ECR)
  - Deploy (if deployment decided)
- [ ] **Output:** Automated CI/CD

#### **Day 28: Frontend Demo (Minimal)**
- [ ] Simple Next.js or React app
- [ ] Pages:
  - Login/Register
  - Player listing
  - Player detail
  - Create order
  - Wallet page
  - My orders
  - Chat (basic)
- [ ] NOT fancy, just functional
- [ ] **Output:** Demo frontend

---

## 📡 API ENDPOINTS

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile
PATCH  /api/auth/profile
POST   /api/auth/change-password
```

### Users (Admin)
```
GET    /api/admin/users
GET    /api/admin/users/:id
PATCH  /api/admin/users/:id/ban
```

### Games (Admin)
```
GET    /api/games
GET    /api/games/:id
POST   /api/admin/games
PATCH  /api/admin/games/:id
DELETE /api/admin/games/:id
```

### Players
```
GET    /api/players (public - with filters)
GET    /api/players/:id
POST   /api/players/profile (create - requires PLAYER role)
PATCH  /api/players/profile (update own)
DELETE /api/players/profile
POST   /api/players/games (add game to profile)
DELETE /api/players/games/:gameId
```

### Orders
```
POST   /api/orders (user creates order)
GET    /api/orders/me (user's orders)
GET    /api/orders/as-player (player's received orders)
GET    /api/orders/:id
PATCH  /api/orders/:id/start (player)
PATCH  /api/orders/:id/complete (player)
POST   /api/orders/:id/cancel (user/player)
GET    /api/admin/orders (admin)
```

### Wallet
```
GET    /api/wallet/me
GET    /api/wallet/transactions
POST   /api/wallet/topup/mock (dev only)
```

### Payments
```
POST   /api/payments/create (topup or order payment)
GET    /api/payments/return (callback from gateway)
POST   /api/payments/webhook (IPN)
GET    /api/payments/transactions
GET    /api/payments/transactions/:id
```

### Conversations & Chat
```
GET    /api/conversations/me
GET    /api/conversations/:id
GET    /api/conversations/:id/messages

WebSocket events:
- join-conversation
- send-message
- typing
- message-received (server → client)
```

### Notifications
```
GET    /api/notifications/me
PATCH  /api/notifications/:id/read
PATCH  /api/notifications/read-all
GET    /api/notifications/unread-count
```

### Health & Monitoring
```
GET    /api/health
GET    /api/health/db
GET    /api/health/redis
```

---

## 🧪 TESTING STRATEGY

### Unit Tests
```yaml
Target: Services, utilities, helpers
Tools: Jest
Coverage: 70%+
Focus:
  - Auth service (hash, verify, JWT)
  - Payment service (URL generation, signature)
  - Wallet service (balance calculations)
  - Order service (state transitions)
  - Commission calculations
```

### Integration Tests
```yaml
Target: API endpoints
Tools: Supertest + Jest
Focus:
  - Auth endpoints
  - Order creation flow
  - Payment callback
  - Wallet operations
  - Chat WebSocket
```

### E2E Tests (Optional)
```yaml
Target: Critical user flows
Tools: Supertest
Flows:
  - User register → login → browse players → create order → pay → complete
  - Player register → create profile → receive order → complete → earn money
```

### Test Database
```yaml
Setup: Separate test database
Strategy: Clean DB before each test suite
Mock: Payment gateway responses
```

---

## 🚀 DEPLOYMENT OPTIONS

> **Status:** Chưa quyết định - sẽ chọn sau khi hoàn thành code

### Option 1: AWS (Full Cloud)
```yaml
Compute: ECS Fargate / EC2
Database: RDS PostgreSQL / Cloudflare D1
Cache: ElastiCache Redis / Upstash
Storage: S3 / Cloudflare R2
Queue: SQS
Notification: SNS
Monitoring: CloudWatch

Cost: $15-50/month
Pros: Full AWS experience, scalable
Cons: Expensive, complex setup
```

### Option 2: Railway.app (Recommended)
```yaml
Platform: Railway.app
Database: Railway PostgreSQL plugin
Cache: Railway Redis plugin
Storage: Cloudflare R2

Cost: $0 (500h free) → $5-10/month
Pros: Easy deploy, auto SSL, Git push deploy
Cons: Less "cloud" experience
```

### Option 3: VPS + Docker (Best Learning)
```yaml
Provider: Hetzner / DigitalOcean
Setup: Docker Compose all-in-one
Database: PostgreSQL container
Cache: Redis container
Proxy: Nginx
SSL: Let's Encrypt

Cost: $5-6/month
Pros: Full DevOps control, cheap
Cons: Manual setup, single point of failure
```

### Option 4: Hybrid
```yaml
Compute: Railway / Render
Database: Supabase (free tier)
Cache: Upstash Redis (free tier)
Storage: Cloudflare R2 (free)
Queue: Upstash QStash (free)

Cost: $0-5/month
Pros: Free tier everything, production URLs
Cons: Multiple platforms to manage
```

### Decision Criteria
- [ ] Budget available?
- [ ] Want to learn AWS specifically?
- [ ] Time constraint for deployment?
- [ ] Need to run long-term or just demo?

---

## 📊 PROGRESS TRACKING

### Week 1: Foundation
```
[x] Day 1: Project setup ✅ 2026-01-12
[ ] Day 2: Auth & RBAC
[ ] Day 3: Error handling & testing
[ ] Day 4: Game & Player module
[ ] Day 5: Wallet module
[ ] Day 6: Order lifecycle
[ ] Day 7: API documentation
```

### Week 2: Payment
```
[ ] Day 8: Payment design
[ ] Day 9: Gateway integration
[ ] Day 10: Callback & webhook
[ ] Day 11: Transaction safety
[ ] Day 12: Commission
[ ] Day 13: Refund
[ ] Day 14: Payment testing
```

### Week 3: Events & Realtime
```
[ ] Day 15: Domain events
[ ] Day 16: Notification module
[ ] Day 17: Email notifications
[ ] Day 18: Queue system
[ ] Day 19: WebSocket setup
[ ] Day 20: Chat implementation
[ ] Day 21: Redis Pub/Sub
```

### Week 4: Production
```
[ ] Day 22: Caching
[ ] Day 23: Security & rate limiting
[ ] Day 24: Logging & monitoring
[ ] Day 25: Database seeding
[ ] Day 26: Docker & Compose
[ ] Day 27: CI/CD
[ ] Day 28: Frontend demo
```

---

## 📝 NOTES & DECISIONS

### Decisions Made
- ✅ Framework: NestJS (TypeScript)
- ✅ Database: PostgreSQL
- ✅ Cache: Redis
- ⏳ Payment: VNPay / Stripe / PayPal (TBD)
- ⏳ Deployment: AWS / Railway / VPS (TBD)

### Open Questions
- [ ] Payment gateway: VNPay (cần business license?) vs Stripe (international)
- [ ] Cloud provider: AWS (expensive, learn) vs Railway (cheap, easy) vs VPS (control)
- [ ] Email service: AWS SES vs Nodemailer + Gmail
- [ ] File upload: Cloudflare R2 (free) vs AWS S3

### Risks
- VNPay sandbox có thể khó setup → Backup: Stripe
- Chat + WebSocket + Redis Pub/Sub scope lớn → Có thể skip nếu hết thời gian
- AWS cost → Monitor billing, set alerts

### Future Enhancements (Post-MVP)
- Review & rating system
- Player schedule/calendar
- Admin dashboard
- Analytics & reporting
- Mobile app (React Native)
- Voice/video call (WebRTC)

---

## 🔗 RESOURCES

### Documentation
- NestJS: https://docs.nestjs.com/
- TypeORM: https://typeorm.io/
- Redis: https://redis.io/docs/
- Socket.IO: https://socket.io/docs/

### Payment Gateways
- VNPay: https://sandbox.vnpayment.vn/
- Stripe: https://stripe.com/docs
- PayPal: https://developer.paypal.com/

### Deployment
- Railway: https://docs.railway.app/
- AWS ECS: https://docs.aws.amazon.com/ecs/
- Cloudflare: https://developers.cloudflare.com/

---

**Last Updated:** 2026-01-12 22:53:49 +07:00
