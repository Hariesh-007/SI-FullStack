import express from 'express';
import {
  getFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
} from '../controllers/facultyController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getFaculty)
  .post(protect, authorizeRoles('faculty'), createFaculty);

router
  .route('/:id')
  .get(getFacultyById)
  .put(protect, authorizeRoles('faculty'), updateFaculty)
  .delete(protect, authorizeRoles('faculty'), deleteFaculty);

export default router;