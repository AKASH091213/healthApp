import express from 'express';
import { signup, login, protect, resetPassword, restrictTo } from '../controllers/authController.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);

// Test route to verify token
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user
    }
  });
});

export default router;
// Admin-only password reset
router.post('/reset-password', protect, restrictTo('admin'), resetPassword);