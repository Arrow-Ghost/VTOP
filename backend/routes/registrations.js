import express from 'express';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles, checkOwnership } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';
import { doSlotsClash } from '../utils/slotMapping.js';

const router = express.Router();

router.use(authenticateToken);

/**
 * @swagger
 * /api/registrations:
 *   get:
 *     summary: Get student registrations
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 */
router.get('/student/:studentId', checkOwnership, async (req, res) => {
  try {
    const { studentId } = req.params;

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
      orderBy: { createdAt: 'desc' },
    });

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/registrations:
 *   post:
 *     summary: Register for a course (Student only)
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('STUDENT'), validate(schemas.registerCourse), async (req, res) => {
  try {
    // Get student ID from authenticated user
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    const { subjectCode, facultyId } = req.body;

    // Check if subject exists
    const subject = await prisma.subject.findUnique({
      where: { code: subjectCode },
    });

    if (!subject) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    // Check if faculty teaches this subject
    const facultySubject = await prisma.facultySubject.findFirst({
      where: {
        facultyId,
        subjectCode,
      },
    });

    if (!facultySubject) {
      return res.status(400).json({ error: 'Faculty does not teach this subject' });
    }

    // Check if already registered
    const existing = await prisma.registration.findUnique({
      where: {
        studentId_subjectCode: {
          studentId: student.id,
          subjectCode,
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Already registered for this subject' });
    }

    // Check slot clash with existing registrations
    const existingRegistrations = await prisma.registration.findMany({
      where: { studentId: student.id },
      include: { subject: true },
    });

    for (const reg of existingRegistrations) {
      const existingSlot = reg.slot || reg.subject.slot;
      if (doSlotsClash(existingSlot, subject.slot)) {
        return res.status(400).json({
          error: `Slot clash detected! Subject ${subject.code} conflicts with ${reg.subject.code} (Slot: ${existingSlot})`,
        });
      }
    }

    // Check credit limit (max 27 credits)
    const totalCredits = student.creditsTaken + subject.credits;
    if (totalCredits > 27) {
      return res.status(400).json({
        error: `Credit limit exceeded! Current: ${student.creditsTaken}, Adding: ${subject.credits}, Total would be: ${totalCredits} (Max: 27)`,
      });
    }

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        studentId: student.id,
        subjectCode,
        facultyId,
        slot: subject.slot,
      },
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

    // Update student credits
    await prisma.student.update({
      where: { id: student.id },
      data: {
        creditsTaken: {
          increment: subject.credits,
        },
      },
    });

    res.status(201).json({
      message: 'Course registered successfully',
      registration,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/registrations/:id:
 *   delete:
 *     summary: Drop a course (Student only)
 *     tags: [Registrations]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', authorizeRoles('STUDENT'), async (req, res) => {
  try {
    const { id } = req.params;

    // Get student
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    // Get registration
    const registration = await prisma.registration.findUnique({
      where: { id },
      include: { subject: true },
    });

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    // Verify ownership
    if (registration.studentId !== student.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete registration
    await prisma.registration.delete({
      where: { id },
    });

    // Update credits
    await prisma.student.update({
      where: { id: student.id },
      data: {
        creditsTaken: {
          decrement: registration.subject.credits,
        },
      },
    });

    res.json({ message: 'Course dropped successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

