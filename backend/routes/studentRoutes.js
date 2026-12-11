import express from 'express';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../controllers/studentController.js';
import { protect, authorizeRoles, canEditStudent } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getStudents)
  .post(protect, authorizeRoles('faculty'), createStudent);

router
  .route('/:id')
  .get(getStudentById)
  .put(protect, canEditStudent, updateStudent)
  .delete(protect, authorizeRoles('faculty'), deleteStudent);

export default router;