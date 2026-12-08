import { formatCurrency, formatDate } from './formatters';

// Returns the number in wa.me form (91XXXXXXXXXX), or null if it isn't one valid Indian mobile
export const toWhatsAppNumber = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  // More than 12 digits usually means two numbers typed into one field
  if (digits.length < 10 || digits.length > 12) return null;
  const mobile = digits.slice(-10);
  return /^[6-9]/.test(mobile) ? `91${mobile}` : null;
};

// "due since 10 Nov 2026" once the date has passed, otherwise "due by ..."
export const dueWording = (dueDate, now = new Date()) => {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return `${new Date(dueDate) < startOfToday ? 'due since' : 'due by'} ${formatDate(dueDate)}`;
};

export const buildReminderMessage = ({ parentName, children, totalDue, oldestDueDate }, now = new Date()) => {
  const names = children.length > 1
    ? `${children.slice(0, -1).join(', ')} and ${children[children.length - 1]}`
    : children[0];

  return `Dear ${parentName}, a gentle reminder: school fees of ${formatCurrency(totalDue)} for ${names} are pending (${dueWording(oldestDueDate, now)}). Kindly pay at the earliest. If already paid, please ignore. - Abubakar English School`;
};

export const remindedThisMonth = (date, now = new Date()) => {
  if (!date) return false;
  const d = new Date(date);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};
