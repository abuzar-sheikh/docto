import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { uploadAvatar } from '../middleware/upload.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/me', userController.getMe);
router.patch('/me', uploadAvatar, userController.updateMe);

router.get('/', restrictTo(ROLES.ADMIN), userController.getUsers);

export default router;
