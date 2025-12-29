import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles, checkOwnership } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/marks/student/:studentId:
 *   get:
 *     summary: Get student marks
 *     tags: [Marks]
 *     security:
 *       - bearerAuth: []
 */
router.get('/student/:studentId', checkOwnership, async (req, res) => {
  try {
    const { studentId } = req.params;

    const marks = await prisma.mark.findMany({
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
      orderBy: {
        subject: {
          code: 'asc',
        },
      },
    });

    res.json(marks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/marks/subject/:subjectCode:
 *   get:
 *     summary: Get marks for a subject (Faculty only)
 *     tags: [Marks]
 *     security:
 *       - bearerAuth: []
 */
router.get('/subject/:subjectCode', authorizeRoles('FACULTY'), async (req, res) => {
  try {
    const { subjectCode } = req.params;

    // Verify faculty teaches this subject
    const faculty = await prisma.faculty.findUnique({
      where: { userId: req.user.id },
    });

    const facultySubject = await prisma.facultySubject.findFirst({
      where: {
        facultyId: faculty.id,
        subjectCode,
      },
    });

    if (!facultySubject) {
      return res.status(403).json({ error: 'You do not teach this subject' });
    }

    // Get all marks for this subject
    const marks = await prisma.mark.findMany({
      where: { subjectCode, facultyId: faculty.id },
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

    // Get all students registered for this subject to ensure faculty can see all enrolled students
    const registrations = await prisma.registration.findMany({
      where: { subjectCode, facultyId: faculty.id },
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
      },
    });

    // Create a map of studentId to mark for quick lookup
    const marksMap = new Map(marks.map(m => [m.studentId, m]));

    // Combine: include all enrolled students, with marks if they exist
    const result = registrations.map(reg => {
      const existingMark = marksMap.get(reg.student.id);
      return existingMark || {
        id: null,
        studentId: reg.student.id,
        subjectCode,
        marks: null,
        grade: null,
        facultyId: faculty.id,
        student: reg.student,
        subject: null, // Will be populated on frontend if needed
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/marks:
 *   post:
 *     summary: Add/Update marks (Faculty only)
 *     tags: [Marks]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('FACULTY'), validate(schemas.addMark), async (req, res) => {
  try {
    const { studentId, subjectCode, marks: marksValue, grade } = req.body;

    // Verify faculty teaches this subject
    const faculty = await prisma.faculty.findUnique({
      where: { userId: req.user.id },
    });

    const facultySubject = await prisma.facultySubject.findFirst({
      where: {
        facultyId: faculty.id,
        subjectCode,
      },
    });

    if (!facultySubject) {
      return res.status(403).json({ error: 'You do not teach this subject' });
    }

    // Check if there's a pending re-evaluation request
    const revaluationRequest = await prisma.revaluationRequest.findFirst({
      where: {
        studentId,
        subjectCode,
        status: 'APPROVED',
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // If no approved re-evaluation request exists, check if marks already exist
    if (!revaluationRequest) {
      const existingMark = await prisma.mark.findUnique({
        where: {
          studentId_subjectCode: {
            studentId,
            subjectCode,
          },
        },
      });

      if (existingMark) {
        return res.status(400).json({
          error: 'Marks already exist. Re-evaluation request must be approved to modify marks.',
        });
      }
    }

    // Create or update marks
    const mark = await prisma.mark.upsert({
      where: {
        studentId_subjectCode: {
          studentId,
          subjectCode,
        },
      },
      update: {
        marks: marksValue,
        grade,
        facultyId: faculty.id,
      },
      create: {
        studentId,
        subjectCode,
        marks: marksValue,
        grade,
        facultyId: faculty.id,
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

    // If this was an approved re-evaluation, mark it as reviewed
    if (revaluationRequest) {
      await prisma.revaluationRequest.update({
        where: { id: revaluationRequest.id },
        data: {
          reviewedAt: new Date(),
        },
      });
    }

    res.json({
      message: 'Marks updated successfully',
      mark,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

