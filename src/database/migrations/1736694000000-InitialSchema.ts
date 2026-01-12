import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1736694000000 implements MigrationInterface {
  name = 'InitialSchema1736694000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create ENUM types
    await queryRunner.query(`
      CREATE TYPE "user_role_enum" AS ENUM('USER', 'PLAYER', 'ADMIN')
    `);

    await queryRunner.query(`
      CREATE TYPE "order_status_enum" AS ENUM('PENDING', 'PAID', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REFUNDED')
    `);

    await queryRunner.query(`
      CREATE TYPE "payment_type_enum" AS ENUM('TOPUP', 'ORDER_PAYMENT', 'REFUND', 'COMMISSION')
    `);

    await queryRunner.query(`
      CREATE TYPE "payment_method_enum" AS ENUM('VNPAY', 'WALLET', 'STRIPE', 'PAYPAL')
    `);

    await queryRunner.query(`
      CREATE TYPE "payment_status_enum" AS ENUM('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED')
    `);

    await queryRunner.query(`
      CREATE TYPE "wallet_transaction_type_enum" AS ENUM('TOPUP', 'ORDER_LOCK', 'ORDER_DEDUCT', 'ORDER_UNLOCK', 'REFUND', 'EARNING', 'COMMISSION')
    `);

    // Users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "email" varchar(255) UNIQUE NOT NULL,
        "password" varchar(255) NOT NULL,
        "username" varchar(100) UNIQUE NOT NULL,
        "role" "user_role_enum" DEFAULT 'USER' NOT NULL,
        "avatar_url" varchar(500),
        "is_verified" boolean DEFAULT false NOT NULL,
        "is_active" boolean DEFAULT true NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      )
    `);

    // Games table
    await queryRunner.query(`
      CREATE TABLE "games" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "name" varchar(100) NOT NULL,
        "slug" varchar(100) UNIQUE NOT NULL,
        "icon_url" varchar(500),
        "description" text,
        "is_active" boolean DEFAULT true NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `);

    // Player profiles table
    await queryRunner.query(`
      CREATE TABLE "player_profiles" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "user_id" uuid UNIQUE NOT NULL,
        "bio" text,
        "hourly_rate" decimal(10,2) NOT NULL,
        "total_orders" integer DEFAULT 0 NOT NULL,
        "rating" decimal(3,2) DEFAULT 0.00 NOT NULL,
        "total_reviews" integer DEFAULT 0 NOT NULL,
        "is_available" boolean DEFAULT true NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_player_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Player games junction table
    await queryRunner.query(`
      CREATE TABLE "player_games" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "player_id" uuid NOT NULL,
        "game_id" uuid NOT NULL,
        "rank" varchar(100),
        "achievements" text,
        "created_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_player_game_player" FOREIGN KEY ("player_id") REFERENCES "player_profiles"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_player_game_game" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE,
        CONSTRAINT "uq_player_game" UNIQUE ("player_id", "game_id")
      )
    `);

    // Wallets table
    await queryRunner.query(`
      CREATE TABLE "wallets" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "user_id" uuid UNIQUE NOT NULL,
        "balance" decimal(12,2) DEFAULT 0.00 NOT NULL,
        "locked_balance" decimal(12,2) DEFAULT 0.00 NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_wallet_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "chk_balance_positive" CHECK ("balance" >= 0),
        CONSTRAINT "chk_locked_balance_positive" CHECK ("locked_balance" >= 0)
      )
    `);

    // Orders table
    await queryRunner.query(`
      CREATE TABLE "orders" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "order_number" varchar(50) UNIQUE NOT NULL,
        "user_id" uuid NOT NULL,
        "player_id" uuid NOT NULL,
        "game_id" uuid NOT NULL,
        "hours" integer NOT NULL,
        "price_per_hour" decimal(10,2) NOT NULL,
        "total_amount" decimal(12,2) NOT NULL,
        "platform_commission" decimal(12,2) NOT NULL,
        "player_amount" decimal(12,2) NOT NULL,
        "status" "order_status_enum" DEFAULT 'PENDING' NOT NULL,
        "note" text,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL,
        "completed_at" timestamp,
        "cancelled_at" timestamp,
        CONSTRAINT "fk_order_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_order_player" FOREIGN KEY ("player_id") REFERENCES "player_profiles"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_order_game" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE,
        CONSTRAINT "chk_hours_positive" CHECK ("hours" > 0),
        CONSTRAINT "chk_amounts_positive" CHECK ("total_amount" > 0 AND "platform_commission" >= 0 AND "player_amount" >= 0)
      )
    `);

    // Payment transactions table
    await queryRunner.query(`
      CREATE TABLE "payment_transactions" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "transaction_code" varchar(100) UNIQUE NOT NULL,
        "user_id" uuid NOT NULL,
        "order_id" uuid,
        "amount" decimal(12,2) NOT NULL,
        "type" "payment_type_enum" NOT NULL,
        "method" "payment_method_enum" NOT NULL,
        "status" "payment_status_enum" DEFAULT 'PENDING' NOT NULL,
        "gateway_response" jsonb,
        "idempotency_key" varchar(255) UNIQUE,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_payment_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_payment_order" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL
      )
    `);

    // Wallet transactions table
    await queryRunner.query(`
      CREATE TABLE "wallet_transactions" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "wallet_id" uuid NOT NULL,
        "amount" decimal(12,2) NOT NULL,
        "type" "wallet_transaction_type_enum" NOT NULL,
        "reference_id" uuid,
        "reference_type" varchar(50),
        "balance_before" decimal(12,2) NOT NULL,
        "balance_after" decimal(12,2) NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_wallet_transaction_wallet" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE
      )
    `);

    // Conversations table
    await queryRunner.query(`
      CREATE TABLE "conversations" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "order_id" uuid UNIQUE NOT NULL,
        "user_id" uuid NOT NULL,
        "player_id" uuid NOT NULL,
        "last_message_at" timestamp,
        "created_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_conversation_order" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_conversation_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_conversation_player" FOREIGN KEY ("player_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Messages table
    await queryRunner.query(`
      CREATE TABLE "messages" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "conversation_id" uuid NOT NULL,
        "sender_id" uuid NOT NULL,
        "content" text NOT NULL,
        "is_read" boolean DEFAULT false NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_message_conversation" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_message_sender" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create index for messages
    await queryRunner.query(`
      CREATE INDEX "idx_messages_conversation_created" ON "messages"("conversation_id", "created_at")
    `);

    // Notifications table
    await queryRunner.query(`
      CREATE TABLE "notifications" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "type" varchar(50) NOT NULL,
        "title" varchar(255) NOT NULL,
        "content" text,
        "data" jsonb,
        "is_read" boolean DEFAULT false NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "fk_notification_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create index for notifications
    await queryRunner.query(`
      CREATE INDEX "idx_notifications_user_read_created" ON "notifications"("user_id", "is_read", "created_at")
    `);

    // Enable UUID extension if not exists
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "idx_notifications_user_read_created"`);
    await queryRunner.query(`DROP INDEX "idx_messages_conversation_created"`);

    // Drop tables in reverse order
    await queryRunner.query(`DROP TABLE "notifications"`);
    await queryRunner.query(`DROP TABLE "messages"`);
    await queryRunner.query(`DROP TABLE "conversations"`);
    await queryRunner.query(`DROP TABLE "wallet_transactions"`);
    await queryRunner.query(`DROP TABLE "payment_transactions"`);
    await queryRunner.query(`DROP TABLE "orders"`);
    await queryRunner.query(`DROP TABLE "wallets"`);
    await queryRunner.query(`DROP TABLE "player_games"`);
    await queryRunner.query(`DROP TABLE "player_profiles"`);
    await queryRunner.query(`DROP TABLE "games"`);
    await queryRunner.query(`DROP TABLE "users"`);

    // Drop ENUMs
    await queryRunner.query(`DROP TYPE "wallet_transaction_type_enum"`);
    await queryRunner.query(`DROP TYPE "payment_status_enum"`);
    await queryRunner.query(`DROP TYPE "payment_method_enum"`);
    await queryRunner.query(`DROP TYPE "payment_type_enum"`);
    await queryRunner.query(`DROP TYPE "order_status_enum"`);
    await queryRunner.query(`DROP TYPE "user_role_enum"`);
  }
}
