import asyncHandler from 'express-async-handler';
import Notice from '../models/Notice.js';
import Student from '../models/Student.js';
import { logAudit, snapshot, diffSnapshots } from '../utils/audit.js';
import { parsePagination, pick } from '../utils/queryHelpers.js';

const NOTICE_FIELDS = ['title', 'body', 'type', 'startDate', 'endDate', 'classes'];

// Admin sees all; teachers and parents see school-wide notices plus those for their classes
const audienceFilter = async (user) => {
  if (user.role === 'admin') return {};
  const classes =
    user.role === 'teacher'
      ? (user.assignedClasses || []).map((a) => a.class)
      : (await Student.find({ parent: user._id, status: 'active' }).select('class')).map((s) => s.class);
  return { $or: [{ classes: { $size: 0 } }, { classes: { $in: classes } }] };
};

const clean = (res, body, existing = {}) => {
  const data = pick(body, NOTICE_FIELDS);
  if (data.endDate === '') data.endDate = null;
  const start = data.startDate ?? existing.startDate;
  const end = data.endDate === undefined ? existing.endDate : data.endDate;
  if (start && end && new Date(end) < new Date(start)) {
    res.status(400);
    throw new Error('End date cannot be before the start date');
  }
  return data;
};

const findNotice = async (req, res) => {
  const notice = await Notice.findById(req.params.id);
  if (!notice) {
    res.status(404);
    throw new Error('Notice not found');
  }
  return notice;
};

// @desc    List notices and holidays
// @route   GET /api/notices
// @access  Private (scoped to the reader's classes)
export const getNotices = asyncHandler(async (req, res) => {
  const { limit } = parsePagination(req.query, 50);
  const data = await Notice.find(await audienceFilter(req.user)).sort({ startDate: -1, createdAt: -1 }).limit(limit);
  res.status(200).json({ success: true, data });
});

// @route   POST /api/notices
// @access  Private/Admin
export const createNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.create({ ...clean(res, req.body), createdBy: req.user._id });
  await logAudit(req, { action: 'create', entity: 'Notice', entityId: notice._id, after: snapshot(notice) });
  res.status(201).json({ success: true, message: 'Notice posted', data: notice });
});

// @route   PUT /api/notices/:id
// @access  Private/Admin
export const updateNotice = asyncHandler(async (req, res) => {
  const notice = await findNotice(req, res);
  const before = snapshot(notice);
  notice.set(clean(res, req.body, notice));
  await notice.save();
  await logAudit(req, { action: 'update', entity: 'Notice', entityId: notice._id, ...diffSnapshots(before, notice) });
  res.status(200).json({ success: true, message: 'Notice updated', data: notice });
});

// @route   DELETE /api/notices/:id
// @access  Private/Admin
export const deleteNotice = asyncHandler(async (req, res) => {
  const notice = await findNotice(req, res);
  await notice.softDelete(req.user._id);
  await logAudit(req, { action: 'delete', entity: 'Notice', entityId: notice._id, before: snapshot(notice) });
  res.status(200).json({ success: true, message: 'Notice deleted' });
});
