import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    photo: {
      type: String,
      default: "",
    },
    specialization: {
      type: String,
      required: [true, "Specialization is required"],
      trim: true,
      maxlength: [100, "Specialization cannot exceed 100 characters"],
    },
    qualifications: [
      {
        degree: {
          type: String,
          required: true,
          trim: true,
        },
        institution: {
          type: String,
          required: true,
          trim: true,
        },
        year: {
          type: Number,
          required: true,
          min: [1900, "Year must be valid"],
          max: [new Date().getFullYear(), "Year cannot be in the future"],
        },
      },
    ],
    experience: {
      type: Number,
      default: 0,
      min: [0, "Experience cannot be negative"],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, "Bio cannot exceed 1000 characters"],
    },
    consultationFee: {
      type: Number,
      required: [true, "Consultation fee is required"],
      min: [0, "Consultation fee cannot be negative"],
    },
    languages: [
      {
        type: String,
        trim: true,
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Single field indexes
doctorSchema.index({ user: 1 }); // Unique index for user lookup
doctorSchema.index({ specialization: 1 }); // For filtering by specialization
doctorSchema.index({ isAvailable: 1 }); // For filtering available doctors
doctorSchema.index({ isVerified: 1 }); // For filtering verified doctors

// Compound indexes for common queries
doctorSchema.index({ isAvailable: 1, isVerified: 1 }); // Patient: list available verified doctors
doctorSchema.index({ specialization: 1, isAvailable: 1 }); // Patient: filter by specialization and availability
doctorSchema.index({ createdAt: -1 }); // For sorting by creation date

const Doctor = mongoose.model("Doctor", doctorSchema);
export default Doctor;
