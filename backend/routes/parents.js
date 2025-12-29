import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/parents:
 *   post:
 *     summary: Create parent profile (Admin only)
 *     tags: [Parents]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('ADMIN'), validate(schemas.createParent), async (req, res) => {
  try {
    const { userId, studentId } = req.body;

    // Verify user exists and is PARENT
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'PARENT') {
      return res.status(400).json({ error: 'User must have PARENT role' });
    }

    // Verify student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const parent = await prisma.parent.create({
      data: {
        userId,
        studentId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        student: {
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
    });

    res.status(201).json({ message: 'Parent profile created successfully', parent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

