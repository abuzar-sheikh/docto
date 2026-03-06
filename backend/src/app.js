import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { generalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import doctorRoutes from './routes/doctors.js';
import appointmentRoutes from './routes/appointments.js';
import patientRoutes from './routes/patients.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);



const app = express();
const apiPrefix = process.env.API_PREFIX || '/api/v1';

// Security middleware - Helmet with optimized configuration
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false, // Allow embedding if needed
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow cross-origin resources
  })
);

// CORS configuration - optimized for production
const corsOptions = {
  origin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',')
    : process.env.NODE_ENV === 'production'
    ? false // Disable in production if not set
    : true, // Allow all in development
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // 24 hours
};

app.use(cors(corsOptions));

// Body parsing middleware with size limits
app.use(express.json({ limit: process.env.JSON_LIMIT || '10kb' }));
app.use(express.urlencoded({ extended: true, limit: process.env.URLENCODED_LIMIT || '10kb' }));
app.use(cookieParser());

// Security middleware
app.use(mongoSanitize()); // Prevent NoSQL injection

// Serve uploads folder as static files
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');
console.log('📁 Upload directory:', uploadDir);
console.log('📁 Upload directory exists:', fs.existsSync(uploadDir));
app.use('/uploads', express.static(uploadDir));

// Apply general rate limiting to all API routes
app.use(apiPrefix, generalLimiter);

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}/doctors`, doctorRoutes);
app.use(`${apiPrefix}/appointments`, appointmentRoutes);
app.use(`${apiPrefix}/patients`, patientRoutes);
app.use(`${apiPrefix}/admin`, adminRoutes);

app.get('/health', (req, res) => {
  res.json({ success: true, message: 'OK' });
});

app.use(errorHandler);

export default app;
