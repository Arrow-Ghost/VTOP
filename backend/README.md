# VTOP Backend

Express.js backend with Prisma ORM and PostgreSQL.

## Environment Variables

Required environment variables (see `.env.example`):

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_ACCESS_SECRET`: Secret for access tokens
- `JWT_REFRESH_SECRET`: Secret for refresh tokens
- `JWT_ACCESS_EXPIRY`: Access token expiry (default: 15m)
- `JWT_REFRESH_EXPIRY`: Refresh token expiry (default: 7d)
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)
- `FRONTEND_URL`: Frontend URL for CORS
- `UPLOAD_DIR`: Directory for file uploads

## Scripts

- `npm start`: Start production server
- `npm run dev`: Start development server with nodemon
- `npm run prisma:generate`: Generate Prisma Client
- `npm run prisma:migrate`: Run database migrations
- `npm run prisma:seed`: Seed database with sample data
- `npm run prisma:studio`: Open Prisma Studio GUI

## Project Structure

```
backend/
├── config/          # Configuration files
├── middleware/      # Express middleware
├── prisma/          # Database schema and migrations
├── routes/          # API route handlers
├── utils/           # Utility functions
├── uploads/         # Uploaded files directory
└── server.js        # Entry point
```

## API Routes

All routes are prefixed with `/api`

- `/auth/*` - Authentication
- `/users/*` - User management (Admin)
- `/students/*` - Student operations
- `/faculty/*` - Faculty operations
- `/parents/*` - Parent operations
- `/subjects/*` - Subject catalog
- `/registrations/*` - Course registration
- `/timetable/*` - Timetable generation
- `/attendance/*` - Attendance tracking
- `/marks/*` - Marks and grades
- `/revaluation/*` - Re-evaluation requests
- `/content/*` - Course content uploads

See Swagger docs at `/api-docs` for complete API documentation.

