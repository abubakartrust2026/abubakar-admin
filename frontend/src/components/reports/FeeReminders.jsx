import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { reportApi } from '../../api/reportApi';
import Loader from '../common/Loader';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { toWhatsAppNumber, buildReminderMessage, remindedThisMonth } from '../../utils/feeReminder';

const FeeReminders = () => {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [pendingOnly, setPendingOnly] = useState(true);

  useEffect(() => {
    reportApi.getFeeReminders()
      .then((res) => setParents(res.data.data.parents))
      .catch(() => {
        setFailed(true);
        toast.error('Failed to load fee reminders');
      })
      .finally(() => setLoading(false));
  }, []);

  // The link itself opens WhatsApp; this only records that it was opened
  const handleOpened = async (parentId) => {
    try {
      const res = await reportApi.markFeeReminderSent(parentId);
      setParents((prev) => prev.map((p) => (
        p._id === parentId ? { ...p, lastRemindedAt: res.data.data.lastRemindedAt } : p
      )));
    } catch {
      toast.error('WhatsApp opened, but the reminder could not be recorded');
    }
  };

  if (loading) return <Loader />;
  if (failed) return <p className="text-center text-gray-400 py-8">Could not load fee reminders. Please refresh the page.</p>;

  const remaining = parents.filter((p) => !remindedThisMonth(p.lastRemindedAt));
  const rows = pendingOnly ? remaining : parents;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b">
        <div>
          <p className="font-semibold text-gray-900">
            {remaining.length} of {parents.length} parents left to remind this month
          </p>
          <p className="text-sm text-gray-500">
            Fees due up to the end of this month. Click Send, then press send in WhatsApp.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={pendingOnly} onChange={(e) => setPendingOnly(e.target.checked)} />
          Not reminded this month
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Parent</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Children</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">Total Due</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Oldest Due Date</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Phone</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">WhatsApp Last Opened</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">Reminder</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-8 text-center text-gray-400">
                  {parents.length === 0 ? 'No pending fees' : 'Everyone has been reminded this month'}
                </td>
              </tr>
            ) : rows.map((p) => {
              const number = toWhatsAppNumber(p.phone);
              return (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="py-3 px-4">{p.parentName}</td>
                  <td className="py-3 px-4">{p.children.join(', ')}</td>
                  <td className="py-3 px-4 text-right font-semibold text-red-600">{formatCurrency(p.totalDue)}</td>
                  <td className="py-3 px-4">{formatDate(p.oldestDueDate)}</td>
                  <td className="py-3 px-4">{p.phone || '-'}</td>
                  <td className="py-3 px-4 text-gray-600">{formatDate(p.lastRemindedAt)}</td>
                  <td className="py-3 px-4 text-right">
                    {number ? (
                      <a
                        href={`https://wa.me/${number}?text=${encodeURIComponent(buildReminderMessage(p))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleOpened(p._id)}
                        className="inline-block px-3 py-1 rounded-md bg-green-600 text-white text-sm font-medium hover:bg-green-700"
                      >
                        {remindedThisMonth(p.lastRemindedAt) ? 'Send again' : 'Send'}
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400">{p.phone ? 'Invalid phone' : 'No phone'}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeeReminders;
