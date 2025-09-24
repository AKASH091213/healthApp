import express from 'express';
import { 
  getAllUsers, 
  getUserById, 
  createUser,
  updateUser, 
  deactivateUser, 
  activateUser, 
  getUserStats 
} from '../controllers/userController.js';
import { protect, restrictTo } from '../controllers/authController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(restrictTo('admin'), getAllUsers)
  .post(restrictTo('admin'), createUser);

router.get('/stats', restrictTo('admin'), getUserStats);

router.route('/:id')
  .get(restrictTo('admin'), getUserById)
  .patch(updateUser);

router.patch('/:id/deactivate', restrictTo('admin'), deactivateUser);
router.patch('/:id/activate', restrictTo('admin'), activateUser);

export default router;
