# Setup Status & Next Steps

## ✅ Completed

1. ✅ Backend dependencies installed
2. ✅ Frontend dependencies installed  
3. ✅ Prisma schema fixed and validated
4. ✅ Prisma Client generated successfully
5. ✅ .env files exist (check if they need configuration)
6. ✅ Backend server starting...
7. ✅ Frontend server starting...

## ⚠️ Required: Database Setup

**PostgreSQL must be installed and running!**

### Step 1: Install PostgreSQL (if not installed)
Download from: https://www.postgresql.org/download/windows/

### Step 2: Create Database
```bash
# Open psql or pgAdmin
psql -U postgres

# Create database
CREATE DATABASE vtop_db;

# Exit
\q
```

### Step 3: Update backend/.env
Edit `backend/.env` and update the DATABASE_URL:
```env
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/vtop_db?schema=public"
```

Replace:
- `YOUR_USERNAME` with your PostgreSQL username (usually `postgres`)
- `YOUR_PASSWORD` with your PostgreSQL password

### Step 4: Run Migrations & Seed
```bash
cd backend
npm run prisma:migrate
npm run prisma:seed
```

## 🚀 Starting Servers

### Backend Server
```bash
cd backend
npm run dev
```
Runs on: **http://localhost:5000**

### Frontend Server  
```bash
cd frontend
npm run dev
```
Runs on: **http://localhost:5173**

## 🔍 Verify Everything Works

1. **Backend Health Check**: http://localhost:5000/health
2. **API Docs**: http://localhost:5000/api-docs
3. **Frontend**: http://localhost:5173

## 📝 Login Credentials (after seeding)

- **Admin**: `admin` / `password123`
- **Student**: `student1` / `password123`
- **Faculty**: `faculty1` / `password123`
- **Parent**: `parent1` / `password123`

## ❗ Troubleshooting

### Backend won't start
- Check if port 5000 is available
- Verify .env file exists in backend/
- Check database connection in DATABASE_URL

### Frontend won't start
- Check if port 5173 is available
- Verify .env file exists in frontend/
- Check that backend is running first

### Database connection errors
- Ensure PostgreSQL service is running
- Verify database `vtop_db` exists
- Check username/password in DATABASE_URL
- Test connection: `psql -U postgres -d vtop_db`

### Migration errors
```bash
# Reset and retry
npm run prisma:migrate reset
npm run prisma:seed
```

## 📋 Quick Command Reference

```bash
# Backend
cd backend
npm run dev              # Start server
npm run prisma:migrate   # Run migrations
npm run prisma:seed      # Seed database
npm run prisma:studio    # Open database GUI

# Frontend
cd frontend
npm run dev              # Start dev server
npm run build            # Build for production
```

---

**Current Status**: Servers are attempting to start. Complete database setup to fully activate the application.

