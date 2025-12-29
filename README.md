# VTOP University Portal

A complete, production-ready university portal system inspired by VTOP with full-stack implementation, role-based access control, and comprehensive academic workflows.

## 🎯 Features

### 🔐 Admin Features
- **User Management**: Create users (Student, Faculty, Parent), assign roles, activate/deactivate accounts
- **Re-evaluation Control**: Review and approve/reject re-evaluation requests
- **Dashboard**: Overview statistics and quick actions

### 🎓 Student Features
- **Course Registration**: Select subjects and faculty with slot clash prevention and credit limit (max 27 credits)
- **Timetable**: Auto-generated weekly timetable based on registered courses
- **Academics**: View marks, grades, and attendance with visual charts
- **Re-evaluation**: Submit and track re-evaluation requests
- **Course Content**: Download materials uploaded by faculty

### 👨‍🏫 Faculty Features
- **Teaching Dashboard**: View subjects and enrolled students
- **Attendance Management**: Mark and update student attendance
- **Marks Management**: Add/update marks (only if re-evaluation approved)
- **Content Upload**: Upload course materials (PDFs, documents, presentations, etc.)

### 👪 Parent Features
- **Read-only Access**: View child's timetable, attendance, marks, and grades
- **Dashboard**: Overview of child's academic progress

## 🛠️ Tech Stack

### Frontend
- **React 18** with **Vite**
- **Tailwind CSS** for styling (Dark theme)
- **Redux Toolkit** for state management
- **React Router** for routing
- **Chart.js** for data visualization
- **Framer Motion** for animations
- **React Icons** for icons

### Backend
- **Node.js** with **Express.js**
- **Prisma** ORM with **PostgreSQL**
- **JWT** authentication (Access + Refresh tokens)
- **bcrypt** for password hashing
- **Zod** for validation
- **Swagger** for API documentation
- **Multer** for file uploads

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/vtop_db?schema=public"
JWT_ACCESS_SECRET=your_super_secret_access_key_change_in_production
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_in_production
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
PORT=5000
NODE_ENV=development
UPLOAD_DIR=./uploads
FRONTEND_URL=http://localhost:5173
```

5. Set up database:
```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database with sample data
npm run prisma:seed
```

6. Start backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`
- API Documentation: `http://localhost:5000/api-docs`
- Health Check: `http://localhost:5000/health`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🔑 Default Credentials

After seeding the database, you can login with:

- **Admin**: `admin` / `password123`
- **Student**: `student1` / `password123`
- **Faculty**: `faculty1` / `password123`
- **Parent**: `parent1` / `password123`

## 📁 Project Structure

```
VTOP/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── swagger.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── students.js
│   │   ├── faculty.js
│   │   ├── parents.js
│   │   ├── subjects.js
│   │   ├── registrations.js
│   │   ├── timetable.js
│   │   ├── attendance.js
│   │   ├── marks.js
│   │   ├── revaluation.js
│   │   └── content.js
│   ├── utils/
│   │   ├── jwt.js
│   │   └── slotMapping.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── student/
│   │   │   ├── faculty/
│   │   │   └── parent/
│   │   ├── store/
│   │   │   ├── slices/
│   │   │   └── store.js
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Access tokens (15min) + Refresh tokens (7days)
- **HTTP-only Cookies**: Secure token storage
- **Role-Based Access Control**: Enforced at both API and UI levels
- **Input Validation**: Zod schemas for all inputs
- **SQL Injection Protection**: Prisma ORM with parameterized queries
- **CORS Configuration**: Configured for production and development
- **Helmet**: Security headers middleware

## 🎨 UI Features

- **Dark Theme**: Modern dark UI inspired by VTOP
- **Responsive Design**: Works on desktop and tablet
- **Smooth Animations**: Framer Motion for transitions
- **Data Visualization**: Chart.js for attendance and marks
- **Real-time Updates**: Redux state management
- **Role-specific Navigation**: Dynamic sidebar based on user role

## 📊 Database Schema

The system uses a normalized database design with the following main entities:

- **Users**: Authentication and basic user info
- **Students**: Academic information (registration number, program, semester, credits)
- **Faculty**: Faculty ID and department
- **Parents**: Links to student accounts
- **Subjects**: Course catalog with slots
- **Registrations**: Student course enrollments
- **Attendance**: Attendance tracking per subject
- **Marks**: Grades and marks per subject
- **Revaluation Requests**: Re-evaluation workflow
- **Content**: Course materials uploaded by faculty

## 🚀 Key Features Explained

### Slot Clash Prevention
- Each subject has a predefined slot (A1, B1, C1, etc.)
- System prevents registration if slots clash
- Automatic timetable generation based on slots

### Credit Limit
- Maximum 27 credits per student
- Real-time validation during registration
- Automatic credit tracking

### Re-evaluation Workflow
1. Student submits re-evaluation request
2. Admin reviews and approves/rejects
3. Only approved requests allow faculty to edit marks
4. Faculty can update marks only after approval

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PATCH /api/users/:id/status` - Update user status

### Students
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create student (Admin)

### Faculty
- `GET /api/faculty` - Get all faculty
- `GET /api/faculty/me` - Get current faculty
- `POST /api/faculty` - Create faculty (Admin)

### Registrations
- `GET /api/registrations/student/:id` - Get student registrations
- `POST /api/registrations` - Register for course
- `DELETE /api/registrations/:id` - Drop course

### Timetable
- `GET /api/timetable/:studentId` - Get student timetable

### Attendance
- `GET /api/attendance/student/:id` - Get student attendance
- `GET /api/attendance/subject/:code` - Get subject attendance (Faculty)
- `POST /api/attendance` - Update attendance (Faculty)

### Marks
- `GET /api/marks/student/:id` - Get student marks
- `GET /api/marks/subject/:code` - Get subject marks (Faculty)
- `POST /api/marks` - Add/update marks (Faculty)

### Re-evaluation
- `GET /api/revaluation` - Get requests
- `POST /api/revaluation` - Submit request (Student)
- `PATCH /api/revaluation/:id/status` - Update status (Admin)

### Content
- `GET /api/content/subject/:code` - Get course content
- `POST /api/content` - Upload content (Faculty)
- `DELETE /api/content/:id` - Delete content (Faculty)

Full API documentation available at `/api-docs` when server is running.

## 🧪 Testing

### Backend
```bash
cd backend
npm run dev
```

### Frontend
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` and login with demo credentials.

## 📄 License

This project is for educational purposes.

## 🤝 Contributing

This is a complete production-ready system. Feel free to extend and customize as needed.

## 📞 Support

For issues or questions, please refer to the code comments which explain the logic in detail.

---

**Built with ❤️ using modern web technologies**

