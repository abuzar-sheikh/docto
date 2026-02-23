import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0, // Sunday
      max: 6, // Saturday
    },
    startTime: {
      type: String,
      required: true,
      match: [/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format (24-hour)'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format (24-hour)'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index - ensures one availability slot per doctor per day
availabilitySchema.index({ doctor: 1, dayOfWeek: 1 }, { unique: true });

// Additional indexes for common queries
availabilitySchema.index({ doctor: 1, isAvailable: 1 }); // Get doctor's available slots
availabilitySchema.index({ dayOfWeek: 1, isAvailable: 1 }); // Filter by day and availability

// Validate that endTime is after startTime
availabilitySchema.pre('save', function (next) {
  const start = this.startTime.split(':').map(Number);
  const end = this.endTime.split(':').map(Number);
  const startMinutes = start[0] * 60 + start[1];
  const endMinutes = end[0] * 60 + end[1];

  if (endMinutes <= startMinutes) {
    next(new Error('End time must be after start time'));
    return;
  }
  next();
});

const Availability = mongoose.model('Availability', availabilitySchema);
export default Availability;
