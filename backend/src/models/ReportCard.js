import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // Absent for grade-only subjects
    maxMarks: { type: Number, min: 1 },
    marksObtained: { type: Number, min: 0 },
    grade: { type: String, trim: true },
  },
  { _id: false }
);

const termSchema = new mongoose.Schema(
  {
    subjects: [subjectSchema],
    conduct: { type: String, trim: true, maxlength: 30 },
    specialDevelopment: { type: String, trim: true, maxlength: 80 },
    hobbies: { type: String, trim: true, maxlength: 80 },
    advice: { type: String, trim: true, maxlength: 80 },
    // Parents see a term only once this is set
    publishedAt: { type: Date },
  },
  { _id: false }
);

const attendanceOverrideSchema = new mongoose.Schema(
  {
    month: { type: Number, min: 1, max: 12, required: true },
    present: { type: Number, min: 0, required: true },
    total: { type: Number, min: 0, required: true },
  },
  { _id: false }
);

const reportCardSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    academicYear: { type: String, required: true, trim: true },
    // Snapshot: promoting a student overwrites these on the Student record
    class: { type: String, required: true, trim: true },
    section: { type: String, trim: true, default: '' },
    rollNumber: { type: String, trim: true, default: '' },
    height: { type: String, trim: true, maxlength: 20 },
    weight: { type: String, trim: true, maxlength: 20 },
    promotedTo: { type: String, trim: true, maxlength: 20 },
    promotedDivision: { type: String, trim: true, maxlength: 10 },
    reopeningDate: { type: Date },
    // Typed-in figures for months before attendance was kept in the app
    attendanceOverrides: [attendanceOverrideSchema],
    terms: {
      term1: { type: termSchema, default: () => ({}) },
      term2: { type: termSchema, default: () => ({}) },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

reportCardSchema.index({ student: 1, academicYear: 1 }, { unique: true });
reportCardSchema.index({ academicYear: 1, class: 1, section: 1 });

export default mongoose.model('ReportCard', reportCardSchema);
