import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import prisma from '../config/database.js';
import { authenticateToken, authorizeRoles, checkOwnership } from '../middleware/auth.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common document types
    const allowedTypes = /pdf|doc|docx|ppt|pptx|xls|xlsx|txt|zip|rar/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only documents, presentations, spreadsheets, and archives are allowed'));
    }
  },
});

router.use(authenticateToken);

/**
 * @swagger
 * /api/content/subject/:subjectCode:
 *   get:
 *     summary: Get course content for a subject
 *     tags: [Content]
 *     security:
 *       - bearerAuth: []
 */
router.get('/subject/:subjectCode', async (req, res) => {
  try {
    const { subjectCode } = req.params;

    // Verify user has access to this subject
    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.id },
      });

      const registration = await prisma.registration.findUnique({
        where: {
          studentId_subjectCode: {
            studentId: student.id,
            subjectCode,
          },
        },
      });

      if (!registration) {
        return res.status(403).json({ error: 'You are not enrolled in this subject' });
      }
    } else if (req.user.role === 'FACULTY') {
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
    }

    const content = await prisma.content.findMany({
      where: { subjectCode },
      include: {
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
        subject: true,
      },
      orderBy: { uploadedAt: 'desc' },
    });

    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/content:
 *   post:
 *     summary: Upload course content (Faculty only)
 *     tags: [Content]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authorizeRoles('FACULTY'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File is required' });
    }

    const { subjectCode, description } = req.body;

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
      // Delete uploaded file if subject validation fails
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ error: 'You do not teach this subject' });
    }

    // Create content record
    const content = await prisma.content.create({
      data: {
        facultyId: faculty.id,
        subjectCode,
        fileUrl: `/uploads/${req.file.filename}`,
        fileName: req.file.originalname,
        description: description || null,
      },
      include: {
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
        subject: true,
      },
    });

    res.status(201).json({
      message: 'Content uploaded successfully',
      content,
    });
  } catch (error) {
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});

/**
 * @swagger
 * /api/content/:id:
 *   delete:
 *     summary: Delete course content (Faculty only)
 *     tags: [Content]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', authorizeRoles('FACULTY'), async (req, res) => {
  try {
    const { id } = req.params;

    // Get content
    const content = await prisma.content.findUnique({
      where: { id },
    });

    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Verify ownership
    const faculty = await prisma.faculty.findUnique({
      where: { userId: req.user.id },
    });

    if (content.facultyId !== faculty.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', content.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.content.delete({
      where: { id },
    });

    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve uploaded files
router.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, '..', uploadDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.download(filePath);
});

export default router;

