// Subjects and grade scale as printed on the school's Progress Report card
export const REPORT_SUBJECTS = [
  'English', 'Marathi', 'Urdu', 'Maths', 'E.v.s./ S.s.', 'Science', 'Diniyat', 'Drawing', 'Creativity', 'P.t.',
];

export const GRADE_SCALE = [
  { grade: 'A1', min: 91 },
  { grade: 'A2', min: 81 },
  { grade: 'B1', min: 71 },
  { grade: 'B2', min: 61 },
  { grade: 'C1', min: 51 },
  { grade: 'C2', min: 41 },
  { grade: 'D', min: 31 },
  { grade: 'E1', min: 21 },
  { grade: 'E2', min: 0 },
];

export const GRADES = GRADE_SCALE.map((g) => g.grade);

export const gradeFor = (percentage) => {
  const rounded = Math.round(percentage);
  return GRADE_SCALE.find((g) => rounded >= g.min).grade;
};

const hasNumber = (v) => v !== undefined && v !== null && v !== '';

// Total, percentage and grade over the subjects that carry marks; grade-only subjects are ignored
export const summarise = (subjects = []) => {
  const marked = subjects.filter((s) => hasNumber(s.maxMarks) && hasNumber(s.marksObtained));
  if (!marked.length) return { total: null, maxTotal: null, percentage: null, grade: '' };
  const total = marked.reduce((sum, s) => sum + Number(s.marksObtained), 0);
  const maxTotal = marked.reduce((sum, s) => sum + Number(s.maxMarks), 0);
  const percentage = Math.round((total / maxTotal) * 10000) / 100;
  return { total, maxTotal, percentage, grade: gradeFor(percentage) };
};

// Validates subject rows from a request. With marks the grade is calculated;
// without them the teacher's chosen grade is kept. Empty rows are dropped.
export const cleanSubjects = (rows) => {
  const out = [];
  for (const row of Array.isArray(rows) ? rows : []) {
    const name = String(row?.name || '').trim();
    if (!REPORT_SUBJECTS.includes(name)) throw new Error(`Unknown subject: ${name || '(blank)'}`);

    const max = hasNumber(row.maxMarks) ? Number(row.maxMarks) : null;
    const got = hasNumber(row.marksObtained) ? Number(row.marksObtained) : null;

    if (got !== null) {
      if (max === null || !Number.isFinite(max) || max < 1) throw new Error(`${name}: enter the maximum marks`);
      if (!Number.isFinite(got) || got < 0 || got > max) throw new Error(`${name}: marks must be between 0 and ${max}`);
      out.push({ name, maxMarks: max, marksObtained: got, grade: gradeFor((got / max) * 100) });
    } else if (GRADES.includes(row.grade)) {
      out.push({ name, grade: row.grade });
    }
  }
  return out;
};
