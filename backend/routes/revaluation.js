import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles, checkOwnership } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/revaluation:
 *   get:
 *     summary: Get re-evaluation requests
 *     tags: [Revaluation]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', async (req, res) => {
  try {
    let requests;

    if (req.user.role === 'ADMIN') {
      // Admin sees all requests
      requests = await prisma.revaluationRequest.findMany({
        include: {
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
          subject: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else if (req.user.role === 'STUDENT') {
      // Students see only their requests
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
      });

      if (!student) {
        return res.status(404).json({ error: 'Student profile not found' });
      }

      requests = await prisma.revaluationRequest.findMany({
        where: { studentId: student.id },
        include: {
          subject: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/revaluation:
 *   post:
 *     summary: Create re-evaluation request (Student only)
 *     tags: [Revaluation]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('STUDENT'), validate(schemas.createRevaluationRequest), async (req, res) => {
  try {
    const { subjectCode, reason } = req.body;

    // Get student
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    // Check if marks exist for this subject
    const mark = await prisma.mark.findUnique({
      where: {
        studentId_subjectCode: {
          studentId: student.id,
          subjectCode,
        },
      },
    });

    if (!mark) {
      return res.status(400).json({ error: 'No marks found for this subject' });
    }

    // Check if there's already a pending request
    const existingRequest = await prisma.revaluationRequest.findFirst({
      where: {
        studentId: student.id,
        subjectCode,
        status: 'PENDING',
      },
    });

    if (existingRequest) {
      return res.status(400).json({ error: 'Pending re-evaluation request already exists' });
    }

    // Create request
    const request = await prisma.revaluationRequest.create({
      data: {
        studentId: student.id,
        subjectCode,
        reason: reason || null,
        status: 'PENDING',
      },
      include: {
        subject: true,
      },
    });

    res.status(201).json({
      message: 'Re-evaluation request submitted successfully',
      request,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/revaluation/:id/status:
 *   patch:
 *     summary: Update re-evaluation status (Admin only)
 *     tags: [Revaluation]
 *     security:
 *       - bearerAuth: []
 */
router.patch('/:id/status', authorizeRoles('ADMIN'), validate(schemas.updateRevaluationStatus), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const request = await prisma.revaluationRequest.update({
      where: { id },
      data: {
        status,
        reviewedAt: new Date(),
      },
      include: {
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
        subject: true,
      },
    });

    res.json({
      message: `Re-evaluation request ${status.toLowerCase()}`,
      request,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

