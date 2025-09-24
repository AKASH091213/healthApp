import express from 'express';
import { 
  createHealthReport, 
  getHealthReports, 
  updateHealthReport, 
  getHealthReportStats 
} from '../controllers/healthReportController.js';
import { protect, restrictTo } from '../controllers/authController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getHealthReports)
  .post(createHealthReport);

router.get('/stats', getHealthReportStats);

router.route('/:id')
  .patch(updateHealthReport);

export default router;