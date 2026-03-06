import { body, validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../models/User.js';

/**
 * Middleware to handle validation errors from express-validator.
 * Must be called after validation chains.
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return next(new ApiError(400, messages.join(', ')));
  }
  next();
};

/**
 * Password strength validator: at least 8 chars, 1 uppercase, 1 lowercase, 1 number.
 */
const isStrongPassword = (value) => {
  if (!value || value.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }
  if (!/[A-Z]/.test(value)) {
    throw new Error('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(value)) {
    throw new Error('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(value)) {
    throw new Error('Password must contain at least one number');
  }
  return true;
};

/**
 * Validation rules for registration.
 */
export const validateRegister = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .custom(isStrongPassword),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name contains invalid characters'),
  body('lastName')
    .trim()
    .isLength({ max: 20 })
    .withMessage('Last name must be between 1 and 20 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name contains invalid characters'),
  body('role')
    .optional()
    .isIn([ROLES.PATIENT, ROLES.DOCTOR])
    .withMessage(`Role must be either ${ROLES.PATIENT} or ${ROLES.DOCTOR}`),
  handleValidationErrors,
];

/**
 * Validation rules for login.
 */
export const validateLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors,
];

/**
 * Validation rules for refresh token.
 */
export const validateRefresh = [
  body('refreshToken')
    .optional()
    .notEmpty()
    .withMessage('Refresh token cannot be empty if provided'),
  handleValidationErrors,
];

/**
 * Validation rules for doctor profile creation.
 */
export const validateDoctorProfile = [
  body('specialization')
    .trim()
    .notEmpty()
    .withMessage('Specialization is required')
    .isLength({ max: 100 })
    .withMessage('Specialization cannot exceed 100 characters'),
  body('qualifications')
    .optional()
    .isArray()
    .withMessage('Qualifications must be an array'),
  body('qualifications.*.degree')
    .if(body('qualifications').isArray())
    .trim()
    .notEmpty()
    .withMessage('Qualification degree is required'),
  body('qualifications.*.institution')
    .if(body('qualifications').isArray())
    .trim()
    .notEmpty()
    .withMessage('Qualification institution is required'),
  body('qualifications.*.year')
    .if(body('qualifications').isArray())
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage('Qualification year must be valid'),
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a non-negative integer'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Bio cannot exceed 1000 characters'),
  body('consultationFee')
    .notEmpty()
    .withMessage('Consultation fee is required')
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a non-negative number'),
  body('languages')
    .optional()
    .isArray()
    .withMessage('Languages must be an array'),
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean'),
  handleValidationErrors,
];

/**
 * Validation rules for availability creation/update.
 */
export const validateAvailability = [
  body('dayOfWeek')
    .optional()
    .isInt({ min: 0, max: 6 })
    .withMessage('Day of week must be between 0 (Sunday) and 6 (Saturday)'),
  body('startTime')
    .optional()
    .matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format (24-hour)'),
  body('endTime')
    .optional()
    .matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('End time must be in HH:MM format (24-hour)'),
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean'),
  handleValidationErrors,
];

/**
 * Validation rules for availability creation (requires all fields).
 */
export const validateAvailabilityCreate = [
  body('dayOfWeek')
    .notEmpty()
    .withMessage('Day of week is required')
    .isInt({ min: 0, max: 6 })
    .withMessage('Day of week must be between 0 (Sunday) and 6 (Saturday)'),
  body('startTime')
    .notEmpty()
    .withMessage('Start time is required')
    .matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format (24-hour)'),
  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('End time must be in HH:MM format (24-hour)'),
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean'),
  handleValidationErrors,
];

/**
 * Validation rules for appointment creation.
 */
export const validateAppointment = [
  body('doctorId')
    .notEmpty()
    .withMessage('Doctor ID is required')
    .isMongoId()
    .withMessage('Invalid doctor ID'),
  body('appointmentDate')
    .notEmpty()
    .withMessage('Appointment date is required')
    .isISO8601()
    .withMessage('Appointment date must be a valid ISO 8601 date'),
  body('appointmentTime')
    .notEmpty()
    .withMessage('Appointment time is required')
    .matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Appointment time must be in HH:MM format (24-hour)'),
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters'),
  handleValidationErrors,
];

/**
 * Validation rules for appointment cancellation.
 */
export const validateCancelAppointment = [
  body('cancellationReason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters'),
  handleValidationErrors,
];

/**
 * Validation rules for completing appointment (notes).
 */
export const validateCompleteAppointment = [
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Notes cannot exceed 100 characters'),
  handleValidationErrors,
];

/**
 * Validation rules for lab report upload.
 */
export const validateLabReport = [
  body('reportName')
    .trim()
    .notEmpty()
    .withMessage('Report name is required')
    .isLength({ max: 200 })
    .withMessage('Report name cannot exceed 200 characters'),
  body('reportType')
    .trim()
    .notEmpty()
    .withMessage('Report type is required')
    .isLength({ max: 100 })
    .withMessage('Report type cannot exceed 100 characters'),
  body('testDate')
    .notEmpty()
    .withMessage('Test date is required')
    .isISO8601()
    .withMessage('Test date must be a valid ISO 8601 date'),
  body('doctorId')
    .optional()
    .isMongoId()
    .withMessage('Invalid doctor ID'),
  body('appointmentId')
    .optional()
    .isMongoId()
    .withMessage('Invalid appointment ID'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
  handleValidationErrors,
];

/**
 * Validation rules for admin user update.
 */
export const validateAdminUserUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name contains invalid characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name contains invalid characters'),
  body('role')
    .optional()
    .isIn([ROLES.PATIENT, ROLES.DOCTOR, ROLES.ADMIN])
    .withMessage(`Role must be one of: ${ROLES.PATIENT}, ${ROLES.DOCTOR}, ${ROLES.ADMIN}`),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  handleValidationErrors,
];

/**
 * Validation rules for admin doctor update.
 */
export const validateAdminDoctorUpdate = [
  body('specialization')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Specialization cannot exceed 100 characters'),
  body('qualifications')
    .optional()
    .isArray()
    .withMessage('Qualifications must be an array'),
  body('qualifications.*.degree')
    .if(body('qualifications').isArray())
    .trim()
    .notEmpty()
    .withMessage('Qualification degree is required'),
  body('qualifications.*.institution')
    .if(body('qualifications').isArray())
    .trim()
    .notEmpty()
    .withMessage('Qualification institution is required'),
  body('qualifications.*.year')
    .if(body('qualifications').isArray())
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage('Qualification year must be valid'),
  body('experience')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience must be a non-negative integer'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Bio cannot exceed 1000 characters'),
  body('consultationFee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a non-negative number'),
  body('languages')
    .optional()
    .isArray()
    .withMessage('Languages must be an array'),
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean'),
  body('isVerified')
    .optional()
    .isBoolean()
    .withMessage('isVerified must be a boolean'),
  handleValidationErrors,
];
