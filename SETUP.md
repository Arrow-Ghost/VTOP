# Setup Guide

## Quick Start

### 1. Database Setup

Make sure PostgreSQL is installed and running.

```bash
# Create database
createdb vtop_db

# Or using psql
psql -U postgres
CREATE DATABASE vtop_db;
\q
```

### 2. Backend Setup

```bash
cd backend
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
# Update DATABASE_URL, JWT secrets, etc.

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed

# Start server
npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:5000/api" > .env

# Start dev server
npm run dev
```

Frontend runs on `http://localhost:5173`

### 4. Access the Application

1. Open `http://localhost:5173`
2. Login with demo credentials:
   - Admin: `admin` / `password123`
   - Student: `student1` / `password123`
   - Faculty: `faculty1` / `password123`
   - Parent: `parent1` / `password123`

## Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env` file
- Verify database exists: `psql -U postgres -l | grep vtop_db`

### Port Already in Use

- Backend: Change `PORT` in `.env`
- Frontend: Change port in `vite.config.js`

### Migration Issues

```bash
# Reset database (WARNING: Deletes all data)
npm run prisma:migrate reset

# Or manually drop and recreate
dropdb vtop_db
createdb vtop_db
npm run prisma:migrate
npm run prisma:seed
```

### Module Not Found Errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Production Deployment

### Backend

1. Set `NODE_ENV=production` in `.env`
2. Update `FRONTEND_URL` to production URL
3. Use strong JWT secrets
4. Configure proper CORS origins
5. Use process manager (PM2, etc.)

### Frontend

1. Build for production:
```bash
npm run build
```

2. Serve the `dist` folder with a web server (nginx, Apache, etc.)

3. Configure API URL:
```bash
VITE_API_URL=https://your-api-domain.com/api
```

## Database Schema

See `backend/prisma/schema.prisma` for complete schema definition.

## API Documentation

Once backend is running, visit `http://localhost:5000/api-docs` for Swagger documentation.

