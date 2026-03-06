import Doctor from '../models/Doctor.js';
import Availability from '../models/Availability.js';
import LabReport, { REPORT_STATUS } from '../models/LabReport.js';
import Appointment from '../models/Appointment.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../models/User.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');

/**
 * GET /patients/doctors - Enhanced doctor listing for patients
 * Query params: specialization, isAvailable, page, limit
 */
export const getDoctors = async (req, res, next) => {
  try {
    const { specialization, isAvailable, page = 1, limit = 20 } = req.query;
    const filter = { isAvailable: true }; // Only show available doctors
    if (specialization) filter.specialization = new RegExp(specialization, 'i');
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [doctors, total] = await Promise.all([
      Doctor.find(filter)
        .populate('user', 'firstName lastName email avatar')
        .select('-qualifications -bio') // Exclude detailed info for listing
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Doctor.countDocuments(filter),
    ]);

    // Get availability for each doctor
    const doctorsWithAvailability = await Promise.all(
      doctors.map(async (doctor) => {
        const availability = await Availability.find({
          doctor: doctor._id,
          isAvailable: true,
        }).select('dayOfWeek startTime endTime').lean();
        return { ...doctor, availability };
      })
    );

    res.json({
      success: true,
      data: {
        doctors: doctorsWithAvailability,
        pagination: { page: Math.ceil(skip / limitNum) + 1, limit: limitNum, total },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /patients/doctors/:id - Get doctor details with full availability
 */
export const getDoctorDetails = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'firstName lastName email avatar')
      .lean();

    if (!doctor || !doctor.isAvailable) {
      throw new ApiError(404, 'Doctor not found or not available');
    }

    const availability = await Availability.find({
      doctor: doctor._id,
      isAvailable: true,
    }).select('dayOfWeek startTime endTime').lean();

    res.json({
      success: true,
      data: {
        doctor: { ...doctor, availability },
      },
    });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid doctor ID'));
      return;
    }
    next(err);
  }
};

/**
 * POST /patients/lab-reports - Upload lab report (Patient only)
 */
export const uploadLabReport = async (req, res, next) => {
  try {
    if (req.user.role !== ROLES.PATIENT) {
      throw new ApiError(403, 'Only patients can upload lab reports');
    }

    if (!req.file) {
      throw new ApiError(400, 'Lab report file is required');
    }

    const { reportName, reportType, testDate, doctorId, appointmentId, notes } = req.body;

    if (!reportName || !reportType || !testDate) {
      throw new ApiError(400, 'Report name, type, and test date are required');
    }

    // Validate doctor if provided
    if (doctorId) {
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        throw new ApiError(404, 'Doctor not found');
      }
    }

    // Validate appointment if provided
    if (appointmentId) {
      const appointment = await Appointment.findOne({
        _id: appointmentId,
        patient: req.user.id,
      });
      if (!appointment) {
        throw new ApiError(404, 'Appointment not found or access denied');
      }
    }

    const labReport = await LabReport.create({
      patient: req.user.id,
      doctor: doctorId || null,
      appointment: appointmentId || null,
      reportName: reportName.trim(),
      reportType: reportType.trim(),
      filePath: req.file.filename, // Store just the filename, not full path
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      testDate: new Date(testDate),
      notes: notes ? notes.trim() : null,
    });

    await labReport.populate([
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } },
      { path: 'appointment', select: 'appointmentDate appointmentTime' },
    ]);

    res.status(201).json({ success: true, data: { labReport } });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /patients/lab-reports - Get patient's lab reports
 */
export const getLabReports = async (req, res, next) => {
  try {
    if (req.user.role !== ROLES.PATIENT) {
      throw new ApiError(403, 'Only patients can view their lab reports');
    }

    const { status, page = 1, limit = 20 } = req.query;
    const filter = { patient: req.user.id };
    if (status && Object.values(REPORT_STATUS).includes(status)) {
      filter.status = status;
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(100, Math.max(1, parseInt(limit, 10)));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [labReports, total] = await Promise.all([
      LabReport.find(filter)
        .populate([
          { path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } },
          { path: 'appointment', select: 'appointmentDate appointmentTime' },
        ])
        .sort({ testDate: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      LabReport.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        labReports,
        pagination: { page: Math.ceil(skip / limitNum) + 1, limit: limitNum, total },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /patients/lab-reports/:id - Get lab report by ID
 */
export const getLabReportById = async (req, res, next) => {
  try {
    const labReport = await LabReport.findById(req.params.id).populate([
      { path: 'doctor', populate: { path: 'user', select: 'firstName lastName email' } },
      { path: 'appointment', select: 'appointmentDate appointmentTime' },
      { path: 'patient', select: 'firstName lastName email' },
    ]);

    if (!labReport) {
      throw new ApiError(404, 'Lab report not found');
    }

    // Check access: Patient can see their own, Doctor can see if assigned
    if (req.user.role === ROLES.PATIENT && labReport.patient._id.toString() !== req.user.id) {
      throw new ApiError(403, 'Access denied');
    }
    if (req.user.role === ROLES.DOCTOR) {
      const doctor = await Doctor.findOne({ user: req.user.id });
      if (!doctor || (labReport.doctor && labReport.doctor._id.toString() !== doctor._id.toString())) {
        throw new ApiError(403, 'Access denied');
      }
    }

    res.json({ success: true, data: { labReport } });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid lab report ID'));
      return;
    }
    next(err);
  }
};

/**
 * DELETE /patients/lab-reports/:id - Delete lab report (Patient only, if pending)
 */
export const deleteLabReport = async (req, res, next) => {
  try {
    if (req.user.role !== ROLES.PATIENT) {
      throw new ApiError(403, 'Only patients can delete their lab reports');
    }

    const labReport = await LabReport.findOne({
      _id: req.params.id,
      patient: req.user.id,
    });

    if (!labReport) {
      throw new ApiError(404, 'Lab report not found');
    }

    if (labReport.status !== REPORT_STATUS.PENDING) {
      throw new ApiError(400, 'Only pending reports can be deleted');
    }

    // Delete file from filesystem
    const fullFilePath = path.join(uploadDir, labReport.filePath);
    if (fs.existsSync(fullFilePath)) {
      fs.unlinkSync(fullFilePath);
    }

    await LabReport.findByIdAndDelete(labReport._id);
    res.json({ success: true, message: 'Lab report deleted' });
  } catch (err) {
    if (err.name === 'CastError') {
      next(new ApiError(400, 'Invalid lab report ID'));
      return;
    }
    next(err);
  }
};
