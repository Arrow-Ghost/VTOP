import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, checkOwnership } from '../middleware/auth.js';
import { generateTimetable } from '../utils/slotMapping.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/timetable/:studentId:
 *   get:
 *     summary: Get student timetable
 *     tags: [Timetable]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:studentId', checkOwnership, async (req, res) => {
  try {
    const { studentId } = req.params;

    // Get all registrations for student
    const registrations = await prisma.registration.findMany({
      where: { studentId },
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
    });

    // Generate timetable
    const timetable = generateTimetable(registrations);

    // Also return raw registrations for detailed view
    res.json({
      timetable,
      registrations,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

