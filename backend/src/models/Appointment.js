import mongoose from 'mongoose';

export const APPOINTMENT_STATUS = Object.freeze({
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
});

const appointmentSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    appointmentDate: {
      type: Date,
      required: [true, 'Appointment date is required'],
    },
    appointmentTime: {
      type: String,
      required: true,
      match: [/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format (24-hour)'],
    },
    status: {
      type: String,
      enum: Object.values(APPOINTMENT_STATUS),
      default: APPOINTMENT_STATUS.PENDING,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [500, 'Reason cannot exceed 500 characters'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    consultationFee: {
      type: Number,
      required: true,
      min: [0, 'Consultation fee cannot be negative'],
    },
    cancelledBy: {
      type: String,
      enum: ['Patient', 'Doctor', 'Admin'],
      default: null,
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Cancellation reason cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound indexes for common queries
appointmentSchema.index({ doctor: 1, appointmentDate: 1, appointmentTime: 1 }); // Prevent duplicates + doctor schedule lookup
appointmentSchema.index({ patient: 1, appointmentDate: -1 }); // Patient: get appointments sorted by date
appointmentSchema.index({ doctor: 1, appointmentDate: -1 }); // Doctor: get appointments sorted by date
appointmentSchema.index({ status: 1, appointmentDate: 1 }); // Admin: filter by status and date
appointmentSchema.index({ patient: 1, status: 1 }); // Patient: filter own appointments by status
appointmentSchema.index({ doctor: 1, status: 1 }); // Doctor: filter own appointments by status

// Single field indexes
appointmentSchema.index({ appointmentDate: 1, appointmentTime: 1 }); // Date range queries
appointmentSchema.index({ createdAt: -1 }); // For sorting by creation date

// Prevent duplicate appointments at same time
appointmentSchema.pre('save', async function (next) {
  if (this.isNew || this.isModified('appointmentDate') || this.isModified('appointmentTime')) {
    const AppointmentModel = this.constructor;
    const existing = await AppointmentModel.findOne({
      doctor: this.doctor,
      appointmentDate: this.appointmentDate,
      appointmentTime: this.appointmentTime,
      status: { $nin: [APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.COMPLETED] },
      _id: { $ne: this._id },
    });
    if (existing) {
      const error = new Error('Appointment slot already booked');
      error.name = 'ValidationError';
      next(error);
      return;
    }
  }
  next();
});

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
