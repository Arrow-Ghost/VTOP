# Commands to Run the VTOP Portal

## ⚠️ Prerequisites

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **PostgreSQL** (v14 or higher) - [Download](https://www.postgresql.org/download/)
3. **npm** (comes with Node.js)

## Step 1: Database Setup

1. Install PostgreSQL and create a database:
```bash
# Using psql command line
psql -U postgres
CREATE DATABASE vtop_db;
\q
```

## Step 2: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies (if SSL error, see troubleshooting below)
npm install

# Generate Prisma Client (already done if you see success above)
npm run prisma:generate

# Create .env file (create manually or copy from instructions)
# Edit .env file with your database credentials:
# DATABASE_URL="postgresql://username:password@localhost:5432/vtop_db?schema=public"
# JWT_ACCESS_SECRET=your_secret_key_here
# JWT_REFRESH_SECRET=your_refresh_secret_key_here
# PORT=5000
# NODE_ENV=development
# FRONTEND_URL=http://localhost:5173
# UPLOAD_DIR=./uploads

# Run database migrations
npm run prisma:migrate

# Seed the database with sample data
npm run prisma:seed

# Start the backend server
npm run dev
```

Backend will run on: **http://localhost:5000**

## Step 3: Frontend Setup (New Terminal)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create .env file
# Add: VITE_API_URL=http://localhost:5000/api

# Start the frontend development server
npm run dev
```

Frontend will run on: **http://localhost:5173**

## Step 4: Access the Application

1. Open browser: **http://localhost:5173**
2. Login with demo credentials:
   - **Admin**: `admin` / `password123`
   - **Student**: `student1` / `password123`
   - **Faculty**: `faculty1` / `password123`
   - **Parent**: `parent1` / `password123`

## 📝 Environment Variables

### backend/.env
```env
DATABASE_URL="postgresql://username:password@localhost:5432/vtop_db?schema=public"
JWT_ACCESS_SECRET=your_super_secret_access_key_change_in_production_12345
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_in_production_12345
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
UPLOAD_DIR=./uploads
```

### frontend/.env
```env
VITE_API_URL=http://localhost:5000/api
```

## 🔧 Troubleshooting

### SSL Errors during npm install

If you get SSL errors, try:

```bash
# Disable SSL verification (for development only)
npm config set strict-ssl false

# Or use registry mirror
npm config set registry http://registry.npmjs.org/

# Clear npm cache
npm cache clean --force

# Then try install again
npm install
```

### Database Connection Errors

- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env` file
- Verify database exists: `psql -U postgres -l | grep vtop_db`

### Port Already in Use

- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.js`

### Migration Errors

```bash
# Reset database (WARNING: deletes all data)
npm run prisma:migrate reset

# Or manually recreate
dropdb vtop_db
createdb vtop_db
npm run prisma:migrate
npm run prisma:seed
```

## 📚 Quick Command Reference

### Backend Commands
```bash
cd backend
npm install                    # Install dependencies
npm run prisma:generate        # Generate Prisma Client
npm run prisma:migrate         # Run database migrations
npm run prisma:seed            # Seed sample data
npm run dev                    # Start development server
npm start                      # Start production server
npm run prisma:studio          # Open Prisma Studio (database GUI)
```

### Frontend Commands
```bash
cd frontend
npm install                    # Install dependencies
npm run dev                    # Start development server
npm run build                  # Build for production
npm run preview                # Preview production build
```

## ✅ Verification Checklist

- [ ] PostgreSQL installed and running
- [ ] Database `vtop_db` created
- [ ] Backend `.env` file created with correct DATABASE_URL
- [ ] Backend dependencies installed
- [ ] Prisma Client generated
- [ ] Database migrations run successfully
- [ ] Database seeded with sample data
- [ ] Backend server running on port 5000
- [ ] Frontend `.env` file created
- [ ] Frontend dependencies installed
- [ ] Frontend server running on port 5173
- [ ] Can access http://localhost:5173
- [ ] Can login with demo credentials

## 🎯 API Documentation

Once backend is running, visit: **http://localhost:5000/api-docs**

