import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";

export const ROLES = Object.freeze({
  PATIENT: "Patient",
  DOCTOR: "Doctor",
  ADMIN: "Admin",
});

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, "Invalid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    photo: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.PATIENT,
    },
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      maxlength: [20, "First name cannot exceed 20 characters"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      maxlength: [20, "Last name cannot exceed 20 characters"],
    },
    avatar: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    refreshToken: {
      type: String,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Single field indexes
userSchema.index({ email: 1 }); // Unique index for login queries
userSchema.index({ role: 1 }); // For filtering by role
userSchema.index({ isActive: 1 }); // For filtering active users

// Compound indexes for common queries
userSchema.index({ role: 1, isActive: 1 }); // Admin: list users by role and status
userSchema.index({ email: 1, isActive: 1 }); // Login with active check
userSchema.index({ createdAt: -1 }); // For sorting by creation date

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
