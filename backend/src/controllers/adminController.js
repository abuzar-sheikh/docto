import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Appointment, { APPOINTMENT_STATUS } from '../models/Appointment.js';
import LabReport, { REPORT_STATUS } from '../models/LabReport.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../models/User.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// ==================== USER MANAGEMENT ====================

/**
 * GET /admin/users - List all users (Admin only)
 */
export const getUsers = async (req, res, next) => {
  try {
    const { role, isActive, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (role && Object.values(ROLES).includes(role)) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    if (search) {
      filter.$or = [
        { email: new RegExp(search, 'i') },
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
      ];
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        users: users.map((u) => sanitizeUser(u)),
        pagination: { page: Math.ceil(skip / limitNum) + 1, limit: limitNum, total },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /admin/users/:id - Get user by ID (Admin only)
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    res.json({ success: true, data: { user: sanitizeUser(user) } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid user ID'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /admin/users/:id - Update user (Admin only)
 */
export const updateUser = async (req, res, next) => {
  try {
    const { firstName, lastName, role, isActive } = req.body;
    const updates = {};

    if (firstName !== undefined) updates.firstName = firstName.trim();
    if (lastName !== undefined) updates.lastName = lastName.trim();
    if (role !== undefined) {
      if (!Object.values(ROLES).includes(role)) {
        throw new ApiError(400, 'Invalid role');
      }
      updates.role = role;
    }
    if (isActive !== undefined) updates.isActive = isActive === 'true' || isActive === true;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.json({ success: true, data: { user: sanitizeUser(user) } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid user ID'));
      return;
    }
    next(err);
  }
};

/**
 * DELETE /admin/users/:id - Delete user (Admin only)
 */
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    // Prevent deleting admin users
    if (user.role === ROLES.ADMIN) {
      throw new ApiError(403, 'Cannot delete admin users');
    }

    // Delete associated doctor profile if exists
    if (user.role === ROLES.DOCTOR) {
      await Doctor.findOneAndDelete({ user: user._id });
    }

    await User.findByIdAndDelete(user._id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid user ID'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /admin/users/:id/activate - Activate/Deactivate user (Admin only)
 */
export const toggleUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      throw new ApiError(400, 'isActive must be a boolean');
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive } },
      { new: true }
    );

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.json({ success: true, data: { user: sanitizeUser(user) } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid user ID'));
      return;
    }
    next(err);
  }
};

// ==================== DOCTOR MANAGEMENT ====================

/**
 * GET /admin/doctors - List all doctors (Admin only)
 */
export const getDoctors = async (req, res, next) => {
  try {
    const { specialization, isAvailable, isVerified, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (specialization) filter.specialization = new RegExp(specialization, 'i');
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    let query = Doctor.find(filter);

    if (search) {
      query = query.populate({
        path: 'user',
        match: {
          $or: [
            { email: new RegExp(search, 'i') },
            { firstName: new RegExp(search, 'i') },
            { lastName: new RegExp(search, 'i') },
          ],
        },
        select: 'firstName lastName email avatar',
      });
    } else {
      query = query.populate('user', 'firstName lastName email avatar');
    }

    const [doctors, total] = await Promise.all([
      query.sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Doctor.countDocuments(filter),
    ]);

    // Filter out doctors with null user if search was used
    const filteredDoctors = search
      ? doctors.filter((d) => d.user !== null)
      : doctors;

    res.json({
      success: true,
      data: {
        doctors: filteredDoctors,
        pagination: { page: Math.ceil(skip / limitNum) + 1, limit: limitNum, total },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /admin/doctors/:id - Get doctor by ID (Admin only)
 */
export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'firstName lastName email avatar');
    if (!doctor) {
      throw new ApiError(404, 'Doctor not found');
    }
    res.json({ success: true, data: { doctor } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid doctor ID'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /admin/doctors/:id - Update doctor (Admin only)
 */
export const updateDoctor = async (req, res, next) => {
  try {
    const {
      specialization,
      qualifications,
      experience,
      bio,
      consultationFee,
      languages,
      isAvailable,
      isVerified,
    } = req.body;

    const updates = {};
    if (specialization !== undefined) updates.specialization = specialization;
    if (qualifications !== undefined) updates.qualifications = qualifications;
    if (experience !== undefined) updates.experience = experience;
    if (bio !== undefined) updates.bio = bio;
    if (consultationFee !== undefined) updates.consultationFee = consultationFee;
    if (languages !== undefined) updates.languages = languages;
    if (isAvailable !== undefined) updates.isAvailable = isAvailable === 'true' || isAvailable === true;
    if (isVerified !== undefined) updates.isVerified = isVerified === 'true' || isVerified === true;

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      throw new ApiError(404, 'Doctor not found');
    }

    await doctor.populate('user', 'firstName lastName email avatar');
    res.json({ success: true, data: { doctor } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid doctor ID'));
      return;
    }
    next(err);
  }
};

/**
 * DELETE /admin/doctors/:id - Delete doctor profile (Admin only)
 */
export const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      throw new ApiError(404, 'Doctor not found');
    }

    await Doctor.findByIdAndDelete(doctor._id);
    res.json({ success: true, message: 'Doctor profile deleted successfully' });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid doctor ID'));
      return;
    }
    next(err);
  }
};

/**
 * PATCH /admin/doctors/:id/verify - Verify/Unverify doctor (Admin only)
 */
export const toggleDoctorVerification = async (req, res, next) => {
  try {
    const { isVerified } = req.body;
    if (typeof isVerified !== 'boolean') {
      throw new ApiError(400, 'isVerified must be a boolean');
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { $set: { isVerified } },
      { new: true }
    );

    if (!doctor) {
      throw new ApiError(404, 'Doctor not found');
    }

    await doctor.populate('user', 'firstName lastName email avatar');
    res.json({ success: true, data: { doctor } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid doctor ID'));
      return;
    }
    next(err);
  }
};

// ==================== APPOINTMENT MANAGEMENT ====================

/**
 * GET /admin/appointments - List all appointments (Admin only)
 */
export const getAppointments = async (req, res, next) => {
  try {
    const {
      status,
      doctorId,
      patientId,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    if (status && Object.values(APPOINTMENT_STATUS).includes(status)) {
      filter.status = status;
    }
    if (doctorId) filter.doctor = doctorId;
    if (patientId) filter.patient = patientId;

    if (startDate || endDate) {
      filter.appointmentDate = {};
      if (startDate) filter.appointmentDate.$gte = new Date(startDate);
      if (endDate) filter.appointmentDate.$lte = new Date(endDate);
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
 * GET /admin/appointments/:id - Get appointment by ID (Admin only)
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
 * GET /admin/dashboard/stats - Get dashboard statistics (Admin only)
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalDoctors,
      totalPatients,
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
      totalLabReports,
      pendingLabReports,
      verifiedDoctors,
      activeUsers,
    ] = await Promise.all([
      User.countDocuments(),
      Doctor.countDocuments(),
      User.countDocuments({ role: ROLES.PATIENT }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: APPOINTMENT_STATUS.PENDING }),
      Appointment.countDocuments({ status: APPOINTMENT_STATUS.CONFIRMED }),
      Appointment.countDocuments({ status: APPOINTMENT_STATUS.COMPLETED }),
      Appointment.countDocuments({ status: APPOINTMENT_STATUS.CANCELLED }),
      LabReport.countDocuments(),
      LabReport.countDocuments({ status: REPORT_STATUS.PENDING }),
      Doctor.countDocuments({ isVerified: true }),
      User.countDocuments({ isActive: true }),
    ]);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          patients: totalPatients,
        },
        doctors: {
          total: totalDoctors,
          verified: verifiedDoctors,
        },
        appointments: {
          total: totalAppointments,
          pending: pendingAppointments,
          confirmed: confirmedAppointments,
          completed: completedAppointments,
          cancelled: cancelledAppointments,
        },
        labReports: {
          total: totalLabReports,
          pending: pendingLabReports,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
