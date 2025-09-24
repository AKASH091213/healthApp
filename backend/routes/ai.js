import express from 'express';
import { generateOutbreakPrediction } from '../services/aiPredictionService.js';
import { protect, restrictTo } from '../controllers/authController.js';

const router = express.Router();

router.use(protect);

router.get('/outbreak-prediction', restrictTo('admin', 'clinic'), generateOutbreakPrediction);

export default router;