import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeFor, summarise, cleanSubjects } from '../src/utils/grading.js';
import { reportMonths, isAcademicYear } from '../src/utils/academicYear.js';

test('grade bands match the printed scale', () => {
  const cases = [[100, 'A1'], [91, 'A1'], [90, 'A2'], [81, 'A2'], [80, 'B1'], [71, 'B1'], [70, 'B2'], [61, 'B2'],
    [60, 'C1'], [51, 'C1'], [50, 'C2'], [41, 'C2'], [40, 'D'], [31, 'D'], [30, 'E1'], [21, 'E1'], [20, 'E2'], [0, 'E2']];
  for (const [pct, grade] of cases) assert.equal(gradeFor(pct), grade, `${pct}%`);
  assert.equal(gradeFor(90.5), 'A1');
  assert.equal(gradeFor(90.4), 'A2');
});

test('totals ignore grade-only subjects', () => {
  const subjects = cleanSubjects([
    { name: 'English', maxMarks: '50', marksObtained: '45' },
    { name: 'Maths', maxMarks: 100, marksObtained: 0 },
    { name: 'Drawing', grade: 'A1' },
    { name: 'Science', maxMarks: 100, marksObtained: '' },
  ]);
  assert.deepEqual(subjects.map((s) => s.name), ['English', 'Maths', 'Drawing']);
  assert.deepEqual(summarise(subjects), { total: 45, maxTotal: 150, percentage: 30, grade: 'E1' });
  assert.equal(summarise([{ name: 'Drawing', grade: 'A1' }]).percentage, null);
});

test('rejects bad rows', () => {
  assert.throws(() => cleanSubjects([{ name: 'English', maxMarks: 50, marksObtained: 51 }]));
  assert.throws(() => cleanSubjects([{ name: 'English', marksObtained: 10 }]));
  assert.throws(() => cleanSubjects([{ name: 'Astrology', grade: 'A1' }]));
});

test('report months run June to April', () => {
  const months = reportMonths('2026-2027');
  assert.equal(months.length, 11);
  assert.deepEqual(months[0], { year: 2026, month: 6 });
  assert.deepEqual(months[10], { year: 2027, month: 4 });
  assert.ok(!isAcademicYear('2025-26'));
});
