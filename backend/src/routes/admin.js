import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validateAdminUserUpdate, validateAdminDoctorUpdate } from '../middleware/validation.js';
import { adminLimiter } from '../middleware/rateLimiter.js';
import { ROLES } from '../models/User.js';

const router = Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(restrictTo(ROLES.ADMIN));
router.use(adminLimiter); // Apply lenient rate limiting for admin operations

// Dashboard stats
router.get('/dashboard/stats', adminController.getDashboardStats);

// User management
router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.patch('/users/:id', validateAdminUserUpdate, adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.patch('/users/:id/activate', adminController.toggleUserStatus);

// Doctor management
router.get('/doctors', adminController.getDoctors);
router.get('/doctors/:id', adminController.getDoctorById);
router.patch('/doctors/:id', validateAdminDoctorUpdate, adminController.updateDoctor);
router.delete('/doctors/:id', adminController.deleteDoctor);
router.patch('/doctors/:id/verify', adminController.toggleDoctorVerification);

// Appointment management
router.get('/appointments', adminController.getAppointments);
router.get('/appointments/:id', adminController.getAppointmentById);

export default router;
