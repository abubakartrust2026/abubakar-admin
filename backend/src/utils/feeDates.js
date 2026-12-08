// Midnight (India time) on the 1st of next month. Fees due before this count as due now.
export const startOfNextMonthIST = () => {
  const offset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(Date.now() + offset);
  return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth() + 1, 1) - offset);
};
