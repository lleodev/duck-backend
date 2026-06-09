import { Router } from 'express';
import { register, requestRegisterOtp, login, getProfile, updateProfile } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/register/otp', requestRegisterOtp);
router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);

export default router;
