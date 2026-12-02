import { Router } from 'express';
import {
  register,
  login,
  getMe,
  logout,
  forgotPassword,
  validateResetToken,
  resetPassword,
} from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Public auth endpoints
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.get('/reset-password/validate', validateResetToken);
router.post('/reset-password', resetPassword);

// Protected owner auth endpoint
router.get('/me', authenticateToken, getMe);

export default router;
