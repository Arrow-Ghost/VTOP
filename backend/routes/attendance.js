import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles, checkOwnership } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/attendance/student/:studentId:
 *   get:
 *     summary: Get student attendance
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 */
router.get('/student/:studentId', checkOwnership, async (req, res) => {
  try {
    const { studentId } = req.params;

    const attendance = await prisma.attendance.findMany({
      where: { studentId },
      include: {
        subject: true,
      },
      orderBy: {
        subject: {
          code: 'asc',
        },
      },
    });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/attendance/subject/:subjectCode:
 *   get:
 *     summary: Get attendance for a subject (Faculty only)
 *     tags: [Attendance]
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

    // Get all students registered for this subject
    const registrations = await prisma.registration.findMany({
      where: { subjectCode },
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
        attendance: true,
      },
    });

    const attendanceRecords = registrations.map((reg) => ({
      student: reg.student,
      attendance: reg.attendance,
    }));

    res.json(attendanceRecords);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/attendance:
 *   post:
 *     summary: Update attendance (Faculty only)
 *     tags: [Attendance]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('FACULTY'), validate(schemas.updateAttendance), async (req, res) => {
  try {
    const { studentId, subjectCode, percentage } = req.body;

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

    // Create or update attendance
    const attendance = await prisma.attendance.upsert({
      where: {
        studentId_subjectCode: {
          studentId,
          subjectCode,
        },
      },
      update: {
        percentage,
      },
      create: {
        studentId,
        subjectCode,
        percentage,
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
      message: 'Attendance updated successfully',
      attendance,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

