import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/faculty:
 *   get:
 *     summary: Get all faculty
 *     tags: [Faculty]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', async (req, res) => {
  try {
    const faculty = await prisma.faculty.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            status: true,
          },
        },
        facultySubjects: {
          include: {
            subject: true,
          },
        },
      },
    });

    res.json(faculty);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/faculty/me:
 *   get:
 *     summary: Get current faculty member's info
 *     tags: [Faculty]
 *     security:
 *       - bearerAuth: []
 */
router.get('/me', authorizeRoles('FACULTY'), async (req, res) => {
  try {
    const faculty = await prisma.faculty.findUnique({
      where: { userId: req.user.id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        facultySubjects: {
          include: {
            subject: true,
          },
        },
      },
    });

    if (!faculty) {
      return res.status(404).json({ error: 'Faculty profile not found' });
    }

    res.json(faculty);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/faculty:
 *   post:
 *     summary: Create faculty (Admin only)
 *     tags: [Faculty]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('ADMIN'), validate(schemas.createFaculty), async (req, res) => {
  try {
    const { userId, facultyId, department } = req.body;

    // Verify user exists and is FACULTY
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'FACULTY') {
      return res.status(400).json({ error: 'User must have FACULTY role' });
    }

    const faculty = await prisma.faculty.create({
      data: {
        userId,
        facultyId,
        department,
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

    res.status(201).json({ message: 'Faculty created successfully', faculty });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

