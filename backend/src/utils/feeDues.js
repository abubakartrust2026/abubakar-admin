import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';

// Unpaid balance per invoice (after part payments), grouped by student and sorted by due date
export const unpaidByStudent = async (studentIds) => {
  const invoices = await Invoice.find({
    student: { $in: studentIds },
    status: { $in: ['pending', 'partially_paid', 'overdue'] },
  }).sort({ dueDate: 1 });

  const paidRows = await Payment.aggregate([
    { $match: { invoice: { $in: invoices.map((inv) => inv._id) }, status: 'completed' } },
    { $group: { _id: '$invoice', totalPaid: { $sum: '$amount' } } },
  ]);
  const paid = new Map(paidRows.map((row) => [String(row._id), row.totalPaid]));

  const result = new Map(studentIds.map((id) => [String(id), []]));
  for (const inv of invoices) {
    const amountDue = inv.total - (paid.get(String(inv._id)) || 0);
    if (amountDue > 0) result.get(String(inv.student))?.push({ dueDate: inv.dueDate, amountDue });
  }
  return result;
};

// Balance on invoices whose due date has passed (India time)
export const overdueAmount = async (studentId) => {
  const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const today = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  const unpaid = (await unpaidByStudent([studentId])).get(String(studentId));
  return unpaid.filter((inv) => inv.dueDate < today).reduce((sum, inv) => sum + inv.amountDue, 0);
};
