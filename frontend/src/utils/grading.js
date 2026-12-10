// On-screen preview of the grade while typing; the server (backend/src/utils/grading.js) is authoritative
const SCALE = [['A1', 91], ['A2', 81], ['B1', 71], ['B2', 61], ['C1', 51], ['C2', 41], ['D', 31], ['E1', 21], ['E2', 0]];

export const gradeFor = (obtained, max) => {
  if (obtained === '' || obtained == null || !Number(max)) return '';
  const pct = Math.round((Number(obtained) / Number(max)) * 100);
  return SCALE.find(([, min]) => pct >= min)?.[0] || '';
};
