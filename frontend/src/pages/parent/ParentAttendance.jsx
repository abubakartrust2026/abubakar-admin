import { useEffect, useState } from 'react';
import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { attendanceApi } from '../../api/attendanceApi';
import { useChildren, ParentPage } from '../../components/parent/ChildPicker';
import Loader from '../../components/common/Loader';
import { getStatusColor } from '../../utils/formatters';

const STATUSES = ['present', 'absent', 'late', 'excused'];
const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

const ParentAttendance = () => {
  const kids = useChildren();
  const childId = kids.child?._id;
  const [cursor, setCursor] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [state, setState] = useState({ loading: true });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const days = new Date(year, month + 1, 0).getDate();

  useEffect(() => {
    if (!childId) return undefined;
    let stale = false;
    setState({ loading: true });
    attendanceApi.getByStudent(childId, { startDate: iso(year, month, 1), endDate: `${iso(year, month, days)}T23:59:59.999Z` })
      .then((res) => { if (!stale) setState({ records: res.data.data }); })
      .catch(() => { if (!stale) setState({ error: 'Could not load attendance. Please try again.' }); });
    return () => { stale = true; };
  }, [childId, year, month, days]);

  const records = state.records || [];
  const byDate = Object.fromEntries(records.map((r) => [r.date.slice(0, 10), r.status]));
  const count = (status) => records.filter((r) => r.status === status).length;

  return (
    <ParentPage title="Attendance" subtitle="Day-by-day attendance" kids={kids}>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 max-w-xl">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCursor(new Date(year, month - 1, 1))} className="p-2 rounded hover:bg-gray-100" aria-label="Previous month">
            <HiChevronLeft className="h-5 w-5" />
          </button>
          <h2 className="font-semibold text-gray-900">{cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
          <button onClick={() => setCursor(new Date(year, month + 1, 1))} className="p-2 rounded hover:bg-gray-100" aria-label="Next month">
            <HiChevronRight className="h-5 w-5" />
          </button>
        </div>
        {state.loading ? <Loader /> : state.error ? (
          <p className="text-center text-red-500 py-8">{state.error}</p>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="text-xs text-gray-400 py-1">{d}</div>)}
              {Array.from({ length: cursor.getDay() }, (_, i) => <div key={`blank-${i}`} />)}
              {Array.from({ length: days }, (_, i) => {
                const status = byDate[iso(year, month, i + 1)];
                return (
                  <div key={i} title={status || ''} className={`py-2 rounded-lg ${status ? getStatusColor(status) : 'text-gray-400'}`}>
                    {i + 1}
                    {status && <span className="sr-only"> {status}</span>}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {STATUSES.map((s) => (
                <span key={s} className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(s)}`}>{s}: {count(s)}</span>
              ))}
            </div>
            {records.length === 0 && <p className="text-sm text-gray-400 mt-3">No attendance recorded for this month.</p>}
          </>
        )}
      </div>
    </ParentPage>
  );
};

export default ParentAttendance;
