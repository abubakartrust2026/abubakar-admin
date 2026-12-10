import express from 'express';
import { getNotices, createNotice, updateNotice, deleteNotice } from '../controllers/noticeController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin', 'teacher', 'parent'), getNotices);
router.post('/', authorize('admin'), createNotice);
router.route('/:id')
  .put(authorize('admin'), updateNotice)
  .delete(authorize('admin'), deleteNotice);

export default router;
