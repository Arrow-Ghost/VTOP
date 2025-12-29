import { z } from 'zod';

/**
 * Validation middleware factory
 * Creates middleware that validates request body against Zod schema
 * @param {z.ZodSchema} schema - Zod schema for validation
 */
export const validate = (schema) => {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      next(error);
    }
  };
};

// Common validation schemas
export const schemas = {
  login: z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
  }),

  createUser: z.object({
    username: z.string().min(3),
    password: z.string().min(6),
    email: z.string().email(),
    role: z.enum(['ADMIN', 'STUDENT', 'FACULTY', 'PARENT']),
  }),

  createStudent: z.object({
    userId: z.string().uuid(),
    registrationNumber: z.string(),
    program: z.string(),
    semester: z.number().int().min(1).max(10),
  }),

  createFaculty: z.object({
    userId: z.string().uuid(),
    facultyId: z.string(),
    department: z.string(),
  }),

  createParent: z.object({
    userId: z.string().uuid(),
    studentId: z.string().uuid(),
  }),

  registerCourse: z.object({
    subjectCode: z.string(),
    facultyId: z.string().uuid(),
  }),

  updateAttendance: z.object({
    studentId: z.string().uuid(),
    subjectCode: z.string(),
    percentage: z.number().min(0).max(100),
  }),

  addMark: z.object({
    studentId: z.string().uuid(),
    subjectCode: z.string(),
    marks: z.number().min(0),
    grade: z.string(),
  }),

  createRevaluationRequest: z.object({
    subjectCode: z.string(),
    reason: z.string().optional(),
  }),

  updateRevaluationStatus: z.object({
    status: z.enum(['APPROVED', 'REJECTED']),
  }),
};
