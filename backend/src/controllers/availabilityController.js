import Availability from '../models/Availability.js';
import Doctor from '../models/Doctor.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * GET /doctors/availability - Get doctor's availability schedule (Doctor only)
 */
export const getAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, 'Doctor profile not found');
    }

    const availability = await Availability.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 });
    res.json({ success: true, data: { availability } });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /doctors/availability - Create availability slot (Doctor only)
 */
export const createAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, 'Doctor profile not found');
    }

    const { dayOfWeek, startTime, endTime, isAvailable } = req.body;

    const existing = await Availability.findOne({ doctor: doctor._id, dayOfWeek });
    if (existing) {
      throw new ApiError(409, 'Availability for this day already exists. Use update instead.');
    }

    const availability = await Availability.create({
      doctor: doctor._id,
      dayOfWeek,
      startTime,
      endTime,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
    });

    res.status(201).json({ success: true, data: { availability } });
  } catch (err) {
    if (err.code === 11000) {
      next(new ApiError(409, 'Availability for this day already exists'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /doctors/availability/:id - Update availability slot (Doctor only)
 */
export const updateAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, 'Doctor profile not found');
    }

    const availability = await Availability.findOne({
      _id: req.params.id,
      doctor: doctor._id,
    });
    if (!availability) {
      throw new ApiError(404, 'Availability not found');
    }

    const { startTime, endTime, isAvailable } = req.body;
    const updates = {};
    if (startTime !== undefined) updates.startTime = startTime;
    if (endTime !== undefined) updates.endTime = endTime;
    if (isAvailable !== undefined) updates.isAvailable = isAvailable;

    Object.assign(availability, updates);
    await availability.save();

    res.json({ success: true, data: { availability } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid availability ID'));
      return;
    }
    next(err);
  }
};

/**
 * DELETE /doctors/availability/:id - Delete availability slot (Doctor only)
 */
export const deleteAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, 'Doctor profile not found');
    }

    const availability = await Availability.findOneAndDelete({
      _id: req.params.id,
      doctor: doctor._id,
    });
    if (!availability) {
      throw new ApiError(404, 'Availability not found');
    }

    res.json({ success: true, message: 'Availability deleted' });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid availability ID'));
      return;
    }
    next(err);
  }
};

/**
 * GET /doctors/:doctorId/availability - Get doctor's availability (Public)
 */
export const getDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.doctorId);
    if (!doctor) {
      throw new ApiError(404, 'Doctor not found');
    }

    const availability = await Availability.find({
      doctor: doctor._id,
      isAvailable: true,
    }).sort({ dayOfWeek: 1 });

    res.json({ success: true, data: { availability } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid doctor ID'));
      return;
    }
    next(err);
  }
};
