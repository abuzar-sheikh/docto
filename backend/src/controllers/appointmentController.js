import Appointment, { APPOINTMENT_STATUS } from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Availability from '../models/Availability.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../models/User.js';

/**
 * POST /appointments - Create appointment (Patient only)
 */
export const createAppointment = async (req, res, next) => {
  try {
    if (req.user.role !== ROLES.PATIENT) {
      throw new ApiError(403, 'Only patients can create appointments');
    }

    const { doctorId, appointmentDate, appointmentTime, reason } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      throw new ApiError(404, 'Doctor not found or not available');
    }

    const appointmentDateTime = new Date(appointmentDate);
    const dayOfWeek = appointmentDateTime.getDay();
    const availability = await Availability.findOne({
      doctor: doctor._id,
      dayOfWeek,
      isAvailable: true,
    });

    if (!availability) {
      throw new ApiError(400, 'Doctor is not available on this day');
    }

    // Check if time slot is within availability hours
    const [startHour, startMin] = availability.startTime.split(':').map(Number);
    const [endHour, endMin] = availability.endTime.split(':').map(Number);
    const [appHour, appMin] = appointmentTime.split(':').map(Number);
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const appMinutes = appHour * 60 + appMin;

    if (appMinutes < startMinutes || appMinutes >= endMinutes) {
      throw new ApiError(400, 'Appointment time is outside doctor availability');
    }

    // Check for existing appointment at same time
    const existing = await Appointment.findOne({
      doctor: doctor._id,
      appointmentDate: appointmentDateTime,
      appointmentTime,
      status: { $nin: [APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.COMPLETED] },
    });

    if (existing) {
      throw new ApiError(409, 'This time slot is already booked');
    }

    const appointment = await Appointment.create({
      doctor: doctor._id,
      patient: req.user.id,
      appointmentDate: appointmentDateTime,
      appointmentTime,
      reason,
      consultationFee: doctor.consultationFee,
      status: APPOINTMENT_STATUS.PENDING,
    });

    await appointment.populate([
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email avatar' } },
      { path: 'patient', select: 'firstName lastName email' },
    ]);

    res.status(201).json({ success: true, data: { appointment } });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /appointments/my-appointments - Get user's appointments (Patient/Doctor)
 */
export const getMyAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (req.user.role === ROLES.PATIENT) {
      filter.patient = req.user.id;
    } else if (req.user.role === ROLES.DOCTOR) {
      const doctor = await Doctor.findOne({ user: req.user.id });
      if (!doctor) {
        throw new ApiError(404, 'Doctor profile not found');
      }
      filter.doctor = doctor._id;
    } else {
      throw new ApiError(403, 'Access denied');
    }

    if (status && Object.values(APPOINTMENT_STATUS).includes(status)) {
      filter.status = status;
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate([
          { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email avatar' } },
          { path: 'patient', select: 'firstName lastName email' },
        ])
        .sort({ appointmentDate: 1, appointmentTime: 1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Appointment.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        appointments,
        pagination: { page: Math.ceil(skip / limitNum) + 1, limit: limitNum, total },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /appointments/:id - Get appointment by ID
 */
export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate([
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email avatar' } },
      { path: 'patient', select: 'firstName lastName email' },
    ]);

    if (!appointment) {
      throw new ApiError(404, 'Appointment not found');
    }

    // Check access: Patient can see their own, Doctor can see their own, Admin can see all
    if (req.user.role === ROLES.PATIENT && appointment.patient._id.toString() !== req.user.id) {
      throw new ApiError(403, 'Access denied');
    }
    if (req.user.role === ROLES.DOCTOR) {
      const doctor = await Doctor.findOne({ user: req.user.id });
      if (!doctor || appointment.doctor._id.toString() !== doctor._id.toString()) {
        throw new ApiError(403, 'Access denied');
      }
    }

    res.json({ success: true, data: { appointment } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid appointment ID'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /appointments/:id/confirm - Confirm appointment (Doctor only)
 */
export const confirmAppointment = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, 'Doctor profile not found');
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: doctor._id,
    });

    if (!appointment) {
      throw new ApiError(404, 'Appointment not found');
    }

    if (appointment.status !== APPOINTMENT_STATUS.PENDING) {
      throw new ApiError(400, 'Only pending appointments can be confirmed');
    }

    appointment.status = APPOINTMENT_STATUS.CONFIRMED;
    await appointment.save();

    await appointment.populate([
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email avatar' } },
      { path: 'patient', select: 'firstName lastName email' },
    ]);

    res.json({ success: true, data: { appointment } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid appointment ID'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /appointments/:id/complete - Complete appointment (Doctor only)
 */
export const completeAppointment = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, 'Doctor profile not found');
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      doctor: doctor._id,
    });

    if (!appointment) {
      throw new ApiError(404, 'Appointment not found');
    }

    if (appointment.status !== APPOINTMENT_STATUS.CONFIRMED) {
      throw new ApiError(400, 'Only confirmed appointments can be completed');
    }

    const { notes } = req.body;
    appointment.status = APPOINTMENT_STATUS.COMPLETED;
    if (notes) appointment.notes = notes;
    await appointment.save();

    await appointment.populate([
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email avatar' } },
      { path: 'patient', select: 'firstName lastName email' },
    ]);

    res.json({ success: true, data: { appointment } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid appointment ID'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /appointments/:id/cancel - Cancel appointment (Patient/Doctor)
 */
export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      throw new ApiError(404, 'Appointment not found');
    }

    // Check access
    if (req.user.role === ROLES.PATIENT && appointment.patient.toString() !== req.user.id) {
      throw new ApiError(403, 'Access denied');
    }
    if (req.user.role === ROLES.DOCTOR) {
      const doctor = await Doctor.findOne({ user: req.user.id });
      if (!doctor || appointment.doctor.toString() !== doctor._id.toString()) {
        throw new ApiError(403, 'Access denied');
      }
    }

    if ([APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.COMPLETED].includes(appointment.status)) {
      throw new ApiError(400, 'Appointment is already cancelled or completed');
    }

    const { cancellationReason } = req.body;
    appointment.status = APPOINTMENT_STATUS.CANCELLED;
    appointment.cancelledBy = req.user.role;
    if (cancellationReason) appointment.cancellationReason = cancellationReason;
    await appointment.save();

    await appointment.populate([
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email avatar' } },
      { path: 'patient', select: 'firstName lastName email' },
    ]);

    res.json({ success: true, data: { appointment } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid appointment ID'));
      return;
    }
    next(err);
  }
};
