import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoSanitize from "express-mongo-sanitize";
import { generalLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import doctorRoutes from "./routes/doctors.js";
import appointmentRoutes from "./routes/appointments.js";
import patientRoutes from "./routes/patients.js";
import adminRoutes from "./routes/admin.js";

const app = express();
const apiPrefix = process.env.API_PREFIX || "/api/v1";

// Security middleware - Helmet with optimized configuration
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    crossOriginEmbedderPolicy: false, // Allow embedding if needed
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Allow cross-origin resources
  }),
);

// CORS configuration - optimized for production
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://doctofrontend.vercel.app",
  // "https://doctofrontend-aqccfprs8-abuzar-sheikhs-projects.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// 🔴 VERY IMPORTANT (missing in your code)
app.options("*", cors());

// Body parsing middleware with size limits
app.use(express.json({ limit: process.env.JSON_LIMIT || "10kb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: process.env.URLENCODED_LIMIT || "10kb",
  }),
);
app.use(cookieParser());

// Security middleware
app.use(mongoSanitize()); // Prevent NoSQL injection

// Apply general rate limiting to all API routes
app.use(apiPrefix, generalLimiter);

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}/doctors`, doctorRoutes);
app.use(`${apiPrefix}/appointments`, appointmentRoutes);
app.use(`${apiPrefix}/patients`, patientRoutes);
app.use(`${apiPrefix}/admin`, adminRoutes);

app.get("/health", (req, res) => {
  res.json({ success: true, message: "OK" });
});

app.use(errorHandler);

export default app;
