import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { validateRegister, validateLogin, validateRefresh } from '../middleware/validation.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Apply strict rate limiting to auth endpoints
router.use(authLimiter);

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/refresh', validateRefresh, authController.refresh);
router.post('/logout', authController.logout);

export default router;
