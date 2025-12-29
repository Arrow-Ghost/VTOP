import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles, checkOwnership } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/students:
 *   get:
 *     summary: Get all students
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', authorizeRoles('ADMIN', 'FACULTY'), async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            status: true,
          },
        },
      },
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/students/:studentId:
 *   get:
 *     summary: Get student by ID
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:studentId', checkOwnership, async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            status: true,
          },
        },
        registrations: {
          include: {
            subject: true,
            faculty: {
              include: {
                user: {
                  select: {
                    username: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/students:
 *   post:
 *     summary: Create student (Admin only)
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('ADMIN'), validate(schemas.createStudent), async (req, res) => {
  try {
    const { userId, registrationNumber, program, semester } = req.body;

    // Verify user exists and is a STUDENT
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'STUDENT') {
      return res.status(400).json({ error: 'User must have STUDENT role' });
    }

    // Check if registration number exists
    const existing = await prisma.student.findUnique({
      where: { registrationNumber },
    });

    if (existing) {
      return res.status(400).json({ error: 'Registration number already exists' });
    }

    const student = await prisma.student.create({
      data: {
        userId,
        registrationNumber,
        program,
        semester,
        creditsTaken: 0,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({ message: 'Student created successfully', student });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

