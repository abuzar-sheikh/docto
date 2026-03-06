import { Router } from "express";
import * as doctorController from "../controllers/doctorController.js";
import * as availabilityController from "../controllers/availabilityController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import {
  validateDoctorProfile,
  validateAvailability,
  validateAvailabilityCreate,
} from "../middleware/validation.js";
import { ROLES } from "../models/User.js";

const router = Router();

// Public routes
router.get("/", doctorController.getDoctors);
router.get("/:id", doctorController.getDoctorById);
router.get(
  "/:doctorId/availability",
  availabilityController.getDoctorAvailability,
);

// Protected routes - Doctor only
router.use(protect);
router.use(restrictTo(ROLES.DOCTOR));

// Doctor profile routes
router.get("/profile/me", doctorController.getProfile);
router.post("/profile", validateDoctorProfile, doctorController.createProfile);
router.patch("/profile", doctorController.updateProfile);

// Availability routes
router.get("/availability/me", availabilityController.getAvailability);
router.post(
  "/availability",
  validateAvailabilityCreate,
  availabilityController.createAvailability,
);
router.patch(
  "/availability/:id",
  validateAvailability,
  availabilityController.updateAvailability,
);
router.delete("/availability/:id", availabilityController.deleteAvailability);

// Patient lab reports (for patients the doctor has appointments with)
router.get(
  "/patients/:patientId/lab-reports",
  doctorController.getPatientLabReports,
);

export default router;
