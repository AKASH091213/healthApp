import express from 'express';
import { 
  createClinic, 
  getClinics, 
  getClinicById, 
  updateClinic, 
  deleteClinic, 
  getClinicStats 
} from '../controllers/clinicController.js';
import { protect, restrictTo } from '../controllers/authController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getClinics)
  .post(restrictTo('admin'), createClinic);

router.get('/stats', getClinicStats);

router.route('/:id')
  .get(getClinicById)
  .patch(restrictTo('admin'), updateClinic)
  .delete(restrictTo('admin'), deleteClinic);

export default router;
