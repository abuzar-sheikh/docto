import Doctor from "../models/Doctor.js";
import User from "../models/User.js";
import LabReport from "../models/LabReport.js";
import Appointment from "../models/Appointment.js";
import { ApiError } from "../utils/ApiError.js";
import { ROLES } from "../models/User.js";

/**
 * GET /doctors/profile - Get doctor profile (Doctor only)
 */
export const getProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id }).populate(
      "user",
      "firstName lastName email avatar",
    );
    if (!doctor) {
      throw new ApiError(404, "Doctor profile not found");
    }
    res.json({ success: true, data: { doctor } });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /doctors/profile - Create doctor profile (Doctor only)
 */
export const createProfile = async (req, res, next) => {
  try {
    const existing = await Doctor.findOne({ user: req.user.id });
    if (existing) {
      throw new ApiError(409, "Doctor profile already exists");
    }

    const {
      specialization,
      qualifications,
      experience,
      bio,
      consultationFee,
      languages,
    } = req.body;

    const doctorPayload = {
      user: req.user.id,
      specialization,
      qualifications: qualifications || [],
      experience: experience || 0,
      bio,
      consultationFee,
      languages: languages || [],
    };

    if (req.file?.filename) {
      doctorPayload.photo = req.file.filename;
    }

    const doctor = await Doctor.create(doctorPayload);

    await doctor.populate("user", "firstName lastName email avatar");
    res.status(201).json({ success: true, data: { doctor } });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /doctors/profile - Update doctor profile (Doctor only)
 */
export const updateProfile = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, "Doctor profile not found");
    }

    if (req.file?.filename) {
      doctor.photo = req.file.filename;
    }

    const {
      specialization,
      qualifications,
      experience,
      bio,
      consultationFee,
      languages,
      isAvailable,
    } = req.body;

    const updates = {};
    if (specialization !== undefined) updates.specialization = specialization;
    if (qualifications !== undefined) updates.qualifications = qualifications;
    if (experience !== undefined) updates.experience = experience;
    if (bio !== undefined) updates.bio = bio;
    if (consultationFee !== undefined)
      updates.consultationFee = consultationFee;
    if (languages !== undefined) updates.languages = languages;
    if (isAvailable !== undefined) updates.isAvailable = isAvailable;

    Object.assign(doctor, updates);
    await doctor.save();

    await doctor.populate("user", "firstName lastName email avatar");
    res.json({ success: true, data: { doctor } });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /doctors - List all doctors (Public or Patient/Admin)
 */
export const getDoctors = async (req, res, next) => {
  try {
    const { specialization, isAvailable, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (specialization) filter.specialization = new RegExp(specialization, "i");
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === "true";

    const skip =
      (Math.max(1, parseInt(page, 10)) - 1) *
      Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [doctors, total] = await Promise.all([
      Doctor.find(filter)
        .populate("user", "firstName lastName email avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Doctor.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        doctors,
        pagination: {
          page: Math.ceil(skip / limitNum) + 1,
          limit: limitNum,
          total,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /doctors/:id - Get doctor by ID (Public)
 */
export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate(
      "user",
      "firstName lastName email avatar",
    );
    if (!doctor) {
      throw new ApiError(404, "Doctor not found");
    }
    res.json({ success: true, data: { doctor } });
  } catch (err) {
    if (err.name === "CastError") {
      next(new ApiError(400, "Invalid doctor ID"));
      return;
    }
    next(err);
  }
};

/**
 * GET /doctors/patients/:patientId/lab-reports - Get lab reports for a patient (Doctor only)
 * Returns reports assigned to this doctor or linked to an appointment with this doctor.
 */
export const getPatientLabReports = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (!doctor) {
      throw new ApiError(404, "Doctor profile not found");
    }
    const { patientId } = req.params;

    // Check if doctor has any appointments with this patient
    const hasAppointmentWithPatient = await Appointment.findOne({
      doctor: doctor._id,
      patient: patientId,
    });

    if (!hasAppointmentWithPatient) {
      throw new ApiError(403, "Access denied. No appointment relationship with this patient.");
    }

    // Get all lab reports for this patient
    const labReports = await LabReport.find({ patient: patientId })
      .populate([
        { path: "appointment", select: "appointmentDate appointmentTime" },
        { path: "doctor", populate: { path: "user", select: "firstName lastName" } },
      ])
      .sort({ testDate: -1 })
      .lean();

    res.json({ success: true, data: { labReports } });
  } catch (err) {
    if (err.name === "CastError") {
      next(new ApiError(400, "Invalid patient ID"));
      return;
    }
    next(err);
  }
};
