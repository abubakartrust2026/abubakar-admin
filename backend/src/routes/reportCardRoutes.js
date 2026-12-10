import express from 'express';
import { getMeta, getClassCards, getStudentCard, saveStudentCard, publishTerm } from '../controllers/reportCardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/meta', authorize('admin', 'teacher'), getMeta);
router.get('/', authorize('admin', 'teacher'), getClassCards);
router.get('/student/:studentId', authorize('admin', 'teacher', 'parent'), getStudentCard);
router.put('/student/:studentId', authorize('admin', 'teacher'), saveStudentCard);
router.post('/publish', authorize('admin'), publishTerm);

export default router;
