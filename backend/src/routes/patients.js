import { Router } from 'express';
import * as patientController from '../controllers/patientController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { uploadLabReport } from '../middleware/upload.js';
import { validateLabReport } from '../middleware/validation.js';
import { uploadLimiter } from '../middleware/rateLimiter.js';
import { ROLES } from '../models/User.js';

const router = Router();

// Public doctor listing (can be accessed without auth for browsing)
router.get('/doctors', patientController.getDoctors);
router.get('/doctors/:id', patientController.getDoctorDetails);

// Protected routes - Patient only
router.use(protect);
router.use(restrictTo(ROLES.PATIENT));

// Lab reports - apply upload rate limiter
router.post('/lab-reports', uploadLimiter, uploadLabReport, validateLabReport, patientController.uploadLabReport);
router.get('/lab-reports', patientController.getLabReports);
router.get('/lab-reports/:id', patientController.getLabReportById);
router.delete('/lab-reports/:id', patientController.deleteLabReport);

export default router;
