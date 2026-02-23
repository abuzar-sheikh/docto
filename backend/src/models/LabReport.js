import mongoose from 'mongoose';

export const REPORT_STATUS = Object.freeze({
  PENDING: 'Pending',
  REVIEWED: 'Reviewed',
  ARCHIVED: 'Archived',
});

const labReportSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      default: null,
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null,
    },
    reportName: {
      type: String,
      required: [true, 'Report name is required'],
      trim: true,
      maxlength: [200, 'Report name cannot exceed 200 characters'],
    },
    reportType: {
      type: String,
      required: [true, 'Report type is required'],
      trim: true,
      maxlength: [100, 'Report type cannot exceed 100 characters'],
    },
    filePath: {
      type: String,
      required: [true, 'File path is required'],
    },
    fileName: {
      type: String,
      required: [true, 'File name is required'],
    },
    fileSize: {
      type: Number,
      required: true,
      min: [0, 'File size cannot be negative'],
    },
    mimeType: {
      type: String,
      required: true,
    },
    testDate: {
      type: Date,
      required: [true, 'Test date is required'],
    },
    status: {
      type: String,
      enum: Object.values(REPORT_STATUS),
      default: REPORT_STATUS.PENDING,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Single field indexes
labReportSchema.index({ patient: 1 }); // Patient: get own reports
labReportSchema.index({ doctor: 1 }); // Doctor: get assigned reports
labReportSchema.index({ appointment: 1 }); // Link to appointments
labReportSchema.index({ status: 1 }); // Filter by status

// Compound indexes for common queries
labReportSchema.index({ patient: 1, status: 1 }); // Patient: filter own reports by status
labReportSchema.index({ patient: 1, testDate: -1 }); // Patient: get reports sorted by date
labReportSchema.index({ doctor: 1, status: 1 }); // Doctor: filter assigned reports by status
labReportSchema.index({ testDate: -1 }); // Sort by test date (most recent first)
labReportSchema.index({ createdAt: -1 }); // Sort by upload date

const LabReport = mongoose.model('LabReport', labReportSchema);
export default LabReport;
