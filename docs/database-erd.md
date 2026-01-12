# PlayerDuo Database Schema (ERD)

## Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o| player_profiles : "has one"
    users ||--o| wallets : "has one"
    users ||--o{ orders : "creates many"
    users ||--o{ payment_transactions : "has many"
    users ||--o{ notifications : "receives many"
    users ||--o{ messages : "sends many"
    
    player_profiles ||--o{ player_games : "plays many"
    player_profiles ||--o{ orders : "receives many"
    
    games ||--o{ player_games : "has many players"
    games ||--o{ orders : "used in many"
    
    wallets ||--o{ wallet_transactions : "has many"
    
    orders ||--o| conversations : "has one"
    orders ||--o{ payment_transactions : "has many"
    
    conversations ||--o{ messages : "contains many"
    
    users {
        uuid id PK
        varchar email UK
        varchar password
        varchar username UK
        enum role "USER, PLAYER, ADMIN"
        varchar avatar_url
        boolean is_verified
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    player_profiles {
        uuid id PK
        uuid user_id FK,UK
        text bio
        decimal hourly_rate
        integer total_orders
        decimal rating "0.00-5.00"
        integer total_reviews
        boolean is_available
        timestamp created_at
        timestamp updated_at
    }
    
    games {
        uuid id PK
        varchar name
        varchar slug UK
        varchar icon_url
        text description
        boolean is_active
        timestamp created_at
    }
    
    player_games {
        uuid id PK
        uuid player_id FK
        uuid game_id FK
        varchar rank
        text achievements
        timestamp created_at
    }
    
    wallets {
        uuid id PK
        uuid user_id FK,UK
        decimal balance
        decimal locked_balance
        timestamp created_at
        timestamp updated_at
    }
    
    orders {
        uuid id PK
        varchar order_number UK
        uuid user_id FK
        uuid player_id FK
        uuid game_id FK
        integer hours
        decimal price_per_hour
        decimal total_amount
        decimal platform_commission
        decimal player_amount
        enum status "PENDING, PAID, IN_PROGRESS, COMPLETED, CANCELLED, REFUNDED"
        text note
        timestamp created_at
        timestamp updated_at
        timestamp completed_at
        timestamp cancelled_at
    }
    
    payment_transactions {
        uuid id PK
        varchar transaction_code UK
        uuid user_id FK
        uuid order_id FK
        decimal amount
        enum type "TOPUP, ORDER_PAYMENT, REFUND, COMMISSION"
        enum method "VNPAY, WALLET, STRIPE, PAYPAL"
        enum status "PENDING, SUCCESS, FAILED, CANCELLED"
        jsonb gateway_response
        varchar idempotency_key UK
        timestamp created_at
        timestamp updated_at
    }
    
    wallet_transactions {
        uuid id PK
        uuid wallet_id FK
        decimal amount
        enum type "TOPUP, ORDER_LOCK, ORDER_DEDUCT, ORDER_UNLOCK, REFUND, EARNING, COMMISSION"
        uuid reference_id
        varchar reference_type
        decimal balance_before
        decimal balance_after
        timestamp created_at
    }
    
    conversations {
        uuid id PK
        uuid order_id FK,UK
        uuid user_id FK
        uuid player_id FK
        timestamp last_message_at
        timestamp created_at
    }
    
    messages {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        text content
        boolean is_read
        timestamp created_at
    }
    
    notifications {
        uuid id PK
        uuid user_id FK
        varchar type
        varchar title
        text content
        jsonb data
        boolean is_read
        timestamp created_at
    }
```

## Key Relationships

### User Ecosystem
- **users** → **player_profiles** (1:0..1): A user can optionally be a player
- **users** → **wallets** (1:1): Each user has exactly one wallet
- **users** → **orders** (1:N): A user can create many orders
- **users** → **notifications** (1:N): A user receives many notifications

### Player System
- **player_profiles** → **player_games** (1:N): A player can play multiple games
- **games** → **player_games** (1:N): A game has many players
- **player_profiles** → **orders** (1:N): A player receives many orders

### Order Flow
- **orders** → **users** (N:1): Order belongs to a user (customer)
- **orders** → **player_profiles** (N:1): Order belongs to a player
- **orders** → **games** (N:1): Order is for a specific game
- **orders** → **conversations** (1:0..1): Order can have a conversation
- **orders** → **payment_transactions** (1:N): Order can have multiple payment attempts

### Financial System
- **wallets** → **wallet_transactions** (1:N): Wallet has transaction history
- **payment_transactions** → **users** (N:1): Transaction belongs to a user
- **payment_transactions** → **orders** (N:0..1): Transaction may be linked to an order

### Communication System
- **conversations** → **messages** (1:N): Conversation contains many messages
- **messages** → **users** (N:1): Message sent by a user

## Constraints & Business Rules

### Users
- Email and username must be unique
- Password must be hashed (bcrypt)
- Role defaults to USER
- Can be promoted to PLAYER or ADMIN

### Player Profiles
- Must have hourly_rate > 0
- Rating between 0.00 and 5.00
- user_id is unique (one profile per user)

### Wallets
- Balance and locked_balance must be >= 0
- Locked balance used during order pending/paid state
- All wallet changes must create wallet_transaction record

### Orders
- Status flow: PENDING → PAID → IN_PROGRESS → COMPLETED
- Can be CANCELLED from PENDING or PAID
- Can be REFUNDED after CANCELLED
- platform_commission calculated as: total_amount × commission_rate
- player_amount calculated as: total_amount - platform_commission
- order_number is unique and auto-generated

### Payment Transactions
- transaction_code is unique
- idempotency_key prevents duplicate charges
- gateway_response stores raw JSON from payment provider
- status transitions: PENDING → SUCCESS | FAILED | CANCELLED

### Wallet Transactions
- Immutable audit log
- Records balance_before and balance_after for every change
- Negative amount = deduction, positive = addition
- Types correspond to business events

### Conversations
- Created automatically when order is PAID
- Only order participants (user + player) can access
- order_id is unique (one conversation per order)

### Messages
- Must belong to a conversation
- sender_id must be either user_id or player_id from conversation
- Indexed by (conversation_id, created_at) for fast retrieval

### Notifications
- Indexed by (user_id, is_read, created_at)
- data field stores contextual JSON (order_id, etc.)
- Types: ORDER_PAID, ORDER_COMPLETED, NEW_MESSAGE, etc.

## Indexes

```sql
-- Performance indexes
CREATE INDEX idx_messages_conversation_created ON messages(conversation_id, created_at);
CREATE INDEX idx_notifications_user_read_created ON notifications(user_id, is_read, created_at);

-- Implicit indexes from UNIQUE constraints
-- users: email, username
-- games: slug
-- orders: order_number
-- payment_transactions: transaction_code, idempotency_key
-- conversations: order_id
-- player_games: (player_id, game_id) composite unique

-- Implicit indexes from PRIMARY KEY
-- All tables have PK index on id column
```

## ENUM Types

```typescript
enum UserRole {
  USER = 'USER',
  PLAYER = 'PLAYER',
  ADMIN = 'ADMIN',
}

enum OrderStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

enum PaymentType {
  TOPUP = 'TOPUP',
  ORDER_PAYMENT = 'ORDER_PAYMENT',
  REFUND = 'REFUND',
  COMMISSION = 'COMMISSION',
}

enum PaymentMethod {
  VNPAY = 'VNPAY',
  WALLET = 'WALLET',
  STRIPE = 'STRIPE',
  PAYPAL = 'PAYPAL',
}

enum PaymentStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

enum WalletTransactionType {
  TOPUP = 'TOPUP',
  ORDER_LOCK = 'ORDER_LOCK',
  ORDER_DEDUCT = 'ORDER_DEDUCT',
  ORDER_UNLOCK = 'ORDER_UNLOCK',
  REFUND = 'REFUND',
  EARNING = 'EARNING',
  COMMISSION = 'COMMISSION',
}
```

## Sample Data Flow

### Order Creation & Payment Flow
```
1. User creates order → Order (PENDING)
2. Lock wallet balance → Wallet (locked_balance += total_amount)
3. Create wallet transaction → WalletTransaction (ORDER_LOCK)
4. User pays via VNPay → PaymentTransaction (PENDING)
5. VNPay callback → PaymentTransaction (SUCCESS)
6. Update order → Order (PAID)
7. Unlock & deduct wallet → Wallet (locked_balance -= amount, balance -= amount)
8. Create wallet transaction → WalletTransaction (ORDER_DEDUCT)
9. Create conversation → Conversation
10. Notify player → Notification

Player starts order:
11. Player starts → Order (IN_PROGRESS)
12. Notify user → Notification

Player completes:
13. Player completes → Order (COMPLETED)
14. Add to player wallet → Wallet (player, balance += player_amount)
15. Create wallet transaction → WalletTransaction (EARNING)
16. Platform commission → WalletTransaction (COMMISSION)
17. Update player stats → PlayerProfile (total_orders++, rating)
18. Notify user → Notification
```

---

**Last Updated:** 2026-01-12
**Schema Version:** 1.0.0
