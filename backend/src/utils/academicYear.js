// School year runs June-April, e.g. "2026-2027"
export const currentAcademicYear = () => {
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const start = ist.getUTCMonth() >= 5 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1;
  return `${start}-${start + 1}`;
};

export const isAcademicYear = (value) => {
  const match = /^(\d{4})-(\d{4})$/.exec(String(value || ''));
  return !!match && Number(match[2]) === Number(match[1]) + 1;
};

// June of the first year to April of the second, as printed on the report card
export const reportMonths = (academicYear) => {
  const start = Number(academicYear.slice(0, 4));
  return [6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4].map((month) => ({ year: month >= 6 ? start : start + 1, month }));
};
