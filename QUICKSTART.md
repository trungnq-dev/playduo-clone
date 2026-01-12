# Quick Start Guide

## Day 1 Setup Complete! ✅

Compilation successful - 0 TypeScript errors! 🎉

## Next Steps to Run the Application

### Option 1: Using Docker Compose (Recommended - Easiest)

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: playerduo-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: playerduo
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: playerduo-redis
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

Run:
```bash
# Start databases
docker-compose up -d

# Run migrations
npm run migration:run

# Start app
npm run start:dev
```

### Option 2: Install PostgreSQL Locally

#### On Ubuntu/Debian:
```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database
sudo -u postgres createdb playerduo

# Or create user and database
sudo -u postgres psql
CREATE USER postgres WITH PASSWORD 'postgres';
CREATE DATABASE playerduo OWNER postgres;
\q
```

#### On macOS:
```bash
# Install via Homebrew
brew install postgresql@15

# Start service
brew services start postgresql@15

# Create database
createdb playerduo
```

#### On Windows:
1. Download PostgreSQL installer: https://www.postgresql.org/download/windows/
2. Run installer and follow setup wizard
3. Use pgAdmin or psql to create database:
```sql
CREATE DATABASE playerduo;
```

### Option 3: Use Supabase (Free Cloud Database)

1. Go to https://supabase.com and create free account
2. Create new project
3. Get connection string from Settings > Database
4. Update `.env`:
```env
DB_HOST=db.xxxxxxxxxxxxx.supabase.co
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your-supabase-password
DB_DATABASE=postgres
```

## Running the Application

```bash
# 1. Install dependencies (if not done)
npm install

# 2. Make sure PostgreSQL is running
# (check with: docker ps OR sudo systemctl status postgresql)

# 3. Run database migrations
npm run migration:run

# 4. Start development server
npm run start:dev
```

Expected output:
```
[Nest] Starting Nest application...
[Nest] TypeOrmModule dependencies initialized
[Nest] AppModule dependencies initialized
🚀 Application is running on: http://localhost:3000/api
```

## Verify It's Working

```bash
# Test the API
curl http://localhost:3000/api

# Should return:
# "Hello World!" (from default controller)
```

## Common Issues

### Issue: "Unable to connect to database"
**Solution:** Make sure PostgreSQL is running
```bash
# Docker
docker-compose ps

# Linux
sudo systemctl status postgresql

# macOS
brew services list
```

### Issue: "Migration error"
**Solution:** Check database credentials in `.env`
```bash
# Test connection
psql -h localhost -U postgres -d playerduo
# Password: postgres
```

### Issue: "Port 3000 already in use"
**Solution:** Change port in `.env`
```env
PORT=3001
```

## What You Can Do Now

1. ✅ See project structure
2. ✅ View database schema: `docs/database-erd.md`
3. ✅ Check migrations: `src/database/migrations/`
4. ✅ Review configuration: `src/config/`
5. ✅ Read implementation plan: `plan.md`

## Ready for Day 2!

Once the app is running successfully, you're ready to start Day 2:
- Create User entity & DTOs
- Implement authentication (register/login)
- Add JWT tokens
- Create auth guards

See `plan.md` for full Day 2 checklist.

---

**Pro Tip:** Use Docker Compose for development - it's the easiest way to get PostgreSQL and Redis running without installing them globally.
