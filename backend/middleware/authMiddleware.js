import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';

// 1. Verify JWT and attach user + role to request
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (decoded.role === 'student') {
        req.user = await Student.findById(decoded.id).select('-password');
      } else if (decoded.role === 'faculty') {
        req.user = await Faculty.findById(decoded.id).select('-password');
      }

      req.role = decoded.role;
      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, please log in first' });
  }
};

// 2. Restrict route to specific roles (e.g., 'faculty')
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.role || !allowedRoles.includes(req.role)) {
      return res.status(403).json({
        message: `Access denied: '${req.role || 'guest'}' role is not permitted to perform this action`,
      });
    }
    next();
  };
};

// 3. Allow Faculty to edit any student, OR a Student to edit ONLY their own record
export const canEditStudent = (req, res, next) => {
  if (req.role === 'faculty') {
    return next();
  }
  if (req.role === 'student' && req.user._id.toString() === req.params.id) {
    return next();
  }
  return res.status(403).json({
    message: 'Access denied: Students can only edit their own profile',
  });
};