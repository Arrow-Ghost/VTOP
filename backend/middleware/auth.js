import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';

/**
 * Authentication Middleware
 * Verifies JWT access token and attaches user to request
 */
export const authenticateToken = async (req, res, next) => {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    
    // Fetch user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        student: true,
        faculty: true,
        parent: true,
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ error: 'Invalid or inactive user' });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(403).json({ error: 'Invalid token' });
  }
};

/**
 * Authorization Middleware
 * Checks if user has required role(s)
 * @param {...string} roles - Allowed roles
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

/**
 * Ownership Middleware
 * Ensures student can only access their own data
 * Admin and faculty can access all data
 */
export const checkOwnership = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    // Admin and faculty can access any student's data
    if (req.user.role === 'ADMIN' || req.user.role === 'FACULTY') {
      return next();
    }

    // Students can only access their own data
    if (req.user.role === 'STUDENT') {
      if (!req.user.student || req.user.student.id !== studentId) {
        return res.status(403).json({ error: 'Access denied: You can only view your own data' });
      }
      return next();
    }

    // Parents can only access their child's data
    if (req.user.role === 'PARENT') {
      if (!req.user.parent || req.user.parent.studentId !== studentId) {
        return res.status(403).json({ error: 'Access denied: You can only view your child\'s data' });
      }
      return next();
    }

    return res.status(403).json({ error: 'Access denied' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

