import asyncHandler from 'express-async-handler';
import ReportCard from '../models/ReportCard.js';
import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import { teacherCanWriteClass } from '../middleware/teacherScope.js';
import { logAudit } from '../utils/audit.js';
import { pick } from '../utils/queryHelpers.js';
import { cleanSubjects, summarise, REPORT_SUBJECTS, GRADES } from '../utils/grading.js';
import { currentAcademicYear, isAcademicYear, reportMonths } from '../utils/academicYear.js';
import { overdueAmount } from '../utils/feeDues.js';

const TERMS = ['term1', 'term2'];
const TERM_FIELDS = ['conduct', 'specialDevelopment', 'hobbies', 'advice'];
const DETAIL_FIELDS = ['height', 'weight', 'promotedTo', 'promotedDivision', 'reopeningDate', 'attendanceOverrides'];

const fail = (res, status, message) => {
  res.status(status);
  throw new Error(message);
};

const requireYear = (res, value) => (isAcademicYear(value) ? value : fail(res, 400, 'Academic year must look like 2026-2027'));

const termView = (term) => {
  const plain = term.toObject();
  return { ...plain, subjects: plain.subjects || [], summary: summarise(plain.subjects) };
};

const monthlyAttendance = async (studentId, academicYear, overrides = []) => {
  const months = reportMonths(academicYear);
  const first = months[0];
  const last = months[months.length - 1];
  const records = await Attendance.find({
    student: studentId,
    date: { $gte: new Date(Date.UTC(first.year, first.month - 1, 1)), $lt: new Date(Date.UTC(last.year, last.month, 1)) },
  }).select('date status');

  return months.map(({ year, month }) => {
    const override = overrides.find((o) => o.month === month);
    if (override) return { year, month, present: override.present, total: override.total };
    const inMonth = records.filter((r) => r.date.getUTCFullYear() === year && r.date.getUTCMonth() === month - 1);
    const present = inMonth.filter((r) => r.status === 'present' || r.status === 'late').length;
    return { year, month, present, total: inMonth.length };
  });
};

// @desc    Subjects and grades used on the card
// @route   GET /api/report-cards/meta
// @access  Private/Admin,Teacher
export const getMeta = (req, res) => {
  res.status(200).json({ success: true, data: { subjects: REPORT_SUBJECTS, grades: GRADES } });
};

// @desc    Students of a class with the state of their cards for one year
// @route   GET /api/report-cards?academicYear=&class=&section=
// @access  Private/Admin,Teacher
export const getClassCards = asyncHandler(async (req, res) => {
  const { class: cls, section = '' } = req.query;
  const academicYear = requireYear(res, req.query.academicYear);
  if (!cls) fail(res, 400, 'Please choose a class');
  if (!teacherCanWriteClass(req.user, cls, section)) fail(res, 403, 'You are not assigned to this class');

  const filter = { class: String(cls), ...(section && { section: String(section) }) };
  const [current, cards] = await Promise.all([
    Student.find({ ...filter, status: 'active' }).select('firstName lastName rollNumber section'),
    ReportCard.find({ ...filter, academicYear }).populate('student', 'firstName lastName rollNumber section'),
  ]);

  // Students who held a card in this class that year, plus current students with no card for that year
  const carded = await ReportCard.find({ academicYear, student: { $in: current.map((s) => s._id) } }).select('student');
  const skip = new Set(carded.map((c) => String(c.student)));

  const rows = [
    ...cards.filter((c) => c.student).map((c) => ({ student: c.student, card: c })),
    ...current.filter((s) => !skip.has(String(s._id))).map((s) => ({ student: s, card: null })),
  ].map(({ student, card }) => ({
    student,
    rollNumber: card?.rollNumber || student.rollNumber || '',
    terms: Object.fromEntries(
      TERMS.map((key) => [key, {
        entered: !!card?.terms[key].subjects.length,
        publishedAt: card?.terms[key].publishedAt || null,
      }])
    ),
  }));
  rows.sort((a, b) => String(a.rollNumber).localeCompare(String(b.rollNumber), undefined, { numeric: true }));

  // Maximum marks already used in this class, to prefill the next student's form
  const defaultMax = { term1: {}, term2: {} };
  for (const card of cards) {
    for (const key of TERMS) {
      for (const s of card.terms[key].subjects) {
        if (s.maxMarks) defaultMax[key][s.name] = s.maxMarks;
      }
    }
  }

  res.status(200).json({ success: true, data: { rows, defaultMax } });
});

// @desc    One student's card for a year
// @route   GET /api/report-cards/student/:studentId?academicYear=
// @access  Private (parents: own child, published terms only, hidden while fees are overdue)
export const getStudentCard = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId).populate('parent', 'phone');
  if (!student) fail(res, 404, 'Student not found');

  const isParent = req.user.role === 'parent';
  if (isParent && String(student.parent?._id) !== String(req.user._id)) {
    fail(res, 403, "Not authorized to view this student's report card");
  }

  const cards = await ReportCard.find({ student: student._id }).sort({ academicYear: -1 });
  const visible = isParent ? cards.filter((c) => TERMS.some((k) => c.terms[k].publishedAt)) : cards;
  const years = visible.map((c) => c.academicYear);

  const requested = req.query.academicYear;
  const academicYear = requested ? requireYear(res, requested) : years[0] || currentAcademicYear();
  const card = visible.find((c) => c.academicYear === academicYear) || null;

  // A teacher needs the class the card belongs to
  if (req.user.role === 'teacher') {
    const cls = card ? card.class : student.class;
    const section = card ? card.section : student.section;
    if (!teacherCanWriteClass(req.user, cls, section)) fail(res, 403, 'You are not assigned to this class');
  }

  if (isParent) {
    const hidden = { academicYear, years, card: null };
    if (!card) return res.status(200).json({ success: true, data: hidden });
    const totalDue = await overdueAmount(student._id);
    if (totalDue > 0) return res.status(200).json({ success: true, data: { ...hidden, locked: true, totalDue } });
  }

  const shows = (key) => !!card && (!isParent || !!card.terms[key].publishedAt);
  const yearEnd = shows('term2');
  const address = student.address || {};

  res.status(200).json({
    success: true,
    data: {
      academicYear,
      years,
      student: {
        _id: student._id,
        name: `${student.firstName} ${student.lastName}`,
        fatherName: student.fatherName || '',
        motherTongue: student.motherTongue || '',
        house: student.house || '',
        saralId: student.saralId || '',
        admissionNumber: student.admissionNumber,
        dateOfBirth: student.dateOfBirth,
        bloodGroup: student.bloodGroup || '',
        address: [address.street, address.city, address.state].filter(Boolean).join(', '),
        pin: address.zipCode || '',
        mobile: student.parent?.phone || '',
      },
      card: {
        class: card ? card.class : student.class,
        section: card ? card.section : student.section || '',
        rollNumber: card ? card.rollNumber : student.rollNumber || '',
        height: card?.height || '',
        weight: card?.weight || '',
        promotedTo: (yearEnd && card.promotedTo) || '',
        promotedDivision: (yearEnd && card.promotedDivision) || '',
        reopeningDate: (yearEnd && card.reopeningDate) || null,
        attendanceOverrides: card?.attendanceOverrides || [],
        terms: Object.fromEntries(TERMS.map((k) => [k, shows(k) ? termView(card.terms[k]) : null])),
      },
      attendance: await monthlyAttendance(student._id, academicYear, card?.attendanceOverrides),
    },
  });
});

// @desc    Save one student's term marks and/or card details
// @route   PUT /api/report-cards/student/:studentId
// @access  Private/Admin,Teacher
export const saveStudentCard = asyncHandler(async (req, res) => {
  const academicYear = requireYear(res, req.body.academicYear);
  const { term, details } = req.body;
  if (!term && !details) fail(res, 400, 'Nothing to save');

  const student = await Student.findById(req.params.studentId);
  if (!student) fail(res, 404, 'Student not found');

  const snapshotFields = { class: student.class, section: student.section || '', rollNumber: student.rollNumber || '' };
  let card = await ReportCard.findOne({ student: student._id, academicYear });
  if (!card) {
    card = new ReportCard({ student: student._id, academicYear, ...snapshotFields });
  } else if (academicYear === currentAcademicYear() && !TERMS.some((k) => card.terms[k].publishedAt)) {
    // Nothing released yet: follow corrections made to the student record
    card.set(snapshotFields);
  }

  if (!teacherCanWriteClass(req.user, card.class, card.section)) fail(res, 403, 'You are not assigned to this class');

  if (term) {
    if (!TERMS.includes(term.key)) fail(res, 400, 'Invalid term');
    const target = card.terms[term.key];
    if (target.publishedAt) fail(res, 409, 'This term is published. Ask the office to unpublish it before editing.');
    try {
      target.subjects = cleanSubjects(term.subjects);
    } catch (err) {
      fail(res, 400, err.message);
    }
    target.set(pick(term, TERM_FIELDS));
  }

  if (details) {
    if (card.terms.term2.publishedAt) {
      fail(res, 409, 'The year is published. Ask the office to unpublish the 2nd term before editing.');
    }
    const update = pick(details, DETAIL_FIELDS);
    if (update.reopeningDate === '') update.reopeningDate = null;
    if (update.attendanceOverrides) {
      const rows = Array.isArray(update.attendanceOverrides) ? update.attendanceOverrides : [];
      if (rows.some((r) => !(Number(r.total) >= 0 && Number(r.present) >= 0 && Number(r.present) <= Number(r.total)))) {
        fail(res, 400, 'Days present cannot be more than working days');
      }
      update.attendanceOverrides = rows;
    }
    card.set(update);
  }

  card.updatedBy = req.user._id;
  await card.save();
  await logAudit(req, {
    action: 'update',
    entity: 'ReportCard',
    entityId: card._id,
    meta: { academicYear, term: term?.key, student: student._id },
  });

  res.status(200).json({ success: true, message: 'Report card saved' });
});

// @desc    Publish or unpublish a term for a whole class
// @route   POST /api/report-cards/publish
// @access  Private/Admin
export const publishTerm = asyncHandler(async (req, res) => {
  const { class: cls, section, term, publish } = req.body;
  const academicYear = requireYear(res, req.body.academicYear);
  if (!cls || !TERMS.includes(term)) fail(res, 400, 'Class and term are required');

  const filter = { academicYear, class: String(cls), ...(section && { section: String(section) }) };
  const path = `terms.${term}.publishedAt`;
  const result = publish
    ? await ReportCard.updateMany(
        { ...filter, [`terms.${term}.subjects.0`]: { $exists: true }, [path]: null },
        { $set: { [path]: new Date() } }
      )
    : await ReportCard.updateMany({ ...filter, [path]: { $ne: null } }, { $unset: { [path]: 1 } });

  await logAudit(req, {
    action: 'bulk_update',
    entity: 'ReportCard',
    meta: { ...filter, term, publish: !!publish, count: result.modifiedCount },
  });

  res.status(200).json({
    success: true,
    message: `${result.modifiedCount} report card(s) ${publish ? 'published' : 'unpublished'}`,
  });
});
