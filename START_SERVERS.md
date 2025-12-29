# Quick Start - Running the Application

## 🚀 Servers Started!

The application servers are now running:

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **API Docs**: http://localhost:5000/api-docs

Your browser should have opened automatically!

## 📝 Login Credentials

Once the database is set up and seeded:

- **Admin**: `admin` / `password123`
- **Student**: `student1` / `password123`
- **Faculty**: `faculty1` / `password123`
- **Parent**: `parent1` / `password123`

## ⚠️ If You See Errors

### Backend Errors

If you see database connection errors:
1. **Set up PostgreSQL database** (see DATABASE_SETUP.md)
2. **Update backend/.env** with your database URL
3. **Run migrations**: `cd backend && npm run prisma:migrate`
4. **Seed data**: `cd backend && npm run prisma:seed`
5. Restart backend: `cd backend && npm run dev`

### Frontend Errors

If frontend shows connection errors:
1. Make sure backend is running on port 5000
2. Check frontend/.env has: `VITE_API_URL=http://localhost:5000/api`
3. Restart frontend: `cd frontend && npm run dev`

## 🔄 Restart Servers

To restart servers manually:

**Backend** (new terminal):
```powershell
cd C:\Users\shris\OneDrive\Desktop\VTOP\backend
npm run dev
```

**Frontend** (new terminal):
```powershell
cd C:\Users\shris\OneDrive\Desktop\VTOP\frontend
npm run dev
```

## 🌐 Access URLs

- **Application**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health
- **API Documentation**: http://localhost:5000/api-docs

## ✨ Features Available

Once fully set up, you can:
- Login with different roles
- Register for courses (Student)
- View timetable
- Mark attendance (Faculty)
- Manage users (Admin)
- View academic records

---

**Note**: Complete database setup to enable all features!

