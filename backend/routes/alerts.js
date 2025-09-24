import express from 'express';
import { 
  createAlert, 
  getAlerts, 
  updateAlert, 
  acknowledgeAlert, 
  getAlertStats 
} from '../controllers/alertController.js';
import { protect, restrictTo } from '../controllers/authController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getAlerts)
  .post(restrictTo('admin', 'clinic'), createAlert);

router.get('/stats', getAlertStats);

router.route('/:id')
  .patch(restrictTo('admin', 'clinic'), updateAlert);

router.post('/:id/acknowledge', acknowledgeAlert);

export default router;
