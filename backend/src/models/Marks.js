import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    exam: { type: String, required: [true, 'Exam name is required'], trim: true },
    subject: { type: String, required: [true, 'Subject is required'], trim: true },
    maxMarks: { type: Number, required: [true, 'Maximum marks is required'], min: [1, 'Maximum marks must be at least 1'] },
    marksObtained: { type: Number, required: true, min: [0, 'Marks cannot be negative'] },
    academicYear: { type: String, required: true, trim: true },
    enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// One mark per student per year per exam per subject; re-entering updates it
marksSchema.index({ student: 1, academicYear: 1, exam: 1, subject: 1 }, { unique: true });
marksSchema.index({ exam: 1, subject: 1 });

const Marks = mongoose.model('Marks', marksSchema);

// The old unique index left out the year, so it would reject the same exam a year later.
// Mongoose adds new indexes but never removes old ones. Safe to run on every start.
export const dropLegacyMarksIndex = async () => {
  try {
    await Marks.collection.dropIndex('student_1_exam_1_subject_1');
    console.log('Removed the old marks index');
  } catch (err) {
    // Already removed, or there is no marks collection yet
    if (!['IndexNotFound', 'NamespaceNotFound'].includes(err.codeName)) {
      console.error(`Could not remove the old marks index: ${err.message}`);
    }
  }
};

export default Marks;
