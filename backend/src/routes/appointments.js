import { Router } from 'express';
import * as appointmentController from '../controllers/appointmentController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  validateAppointment,
  validateCancelAppointment,
  validateCompleteAppointment,
} from '../middleware/validation.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

// Patient/Doctor routes
router.post('/', validateAppointment, appointmentController.createAppointment);
router.get('/my-appointments', appointmentController.getMyAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.patch('/:id/cancel', validateCancelAppointment, appointmentController.cancelAppointment);

// Doctor-only routes
router.patch('/:id/confirm', restrictTo(ROLES.DOCTOR), appointmentController.confirmAppointment);
router.patch('/:id/complete', restrictTo(ROLES.DOCTOR), validateCompleteAppointment, appointmentController.completeAppointment);

export default router;
