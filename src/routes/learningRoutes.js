import { Router } from 'express';
import {
  getDashboardData,
  getLearningMap,
  getRanking,
  getLessonSession,
  completeLessonSession,
} from '../controllers/learningController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', authMiddleware, getDashboardData);
router.get('/map', authMiddleware, getLearningMap);
router.get('/ranking', authMiddleware, getRanking);
router.get('/lessons/:lessonId', authMiddleware, getLessonSession);
router.post('/lessons/:lessonId/complete', authMiddleware, completeLessonSession);

export default router;
