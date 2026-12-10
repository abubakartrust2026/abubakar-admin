import { useEffect, useState } from 'react';
import { timetableApi } from '../../api/teacherApi';
import { useChildren, ParentPage } from '../../components/parent/ChildPicker';
import Loader from '../../components/common/Loader';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const ParentTimetable = () => {
  const kids = useChildren();
  const child = kids.child;
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    if (!child) return undefined;
    let stale = false;
    setState({ loading: true });
    timetableApi.get({ class: child.class })
      .then((res) => {
        const rows = res.data.data.filter((r) => !r.section || r.section === (child.section || ''));
        // A section's own row for a day replaces the whole-class one
        const days = DAYS.map((day) => rows.filter((r) => r.day === day).sort((a, b) => b.section.localeCompare(a.section))[0])
          .filter(Boolean);
        if (!stale) setState({ days });
      })
      .catch(() => { if (!stale) setState({ error: 'Could not load the timetable. Please try again.' }); });
    return () => { stale = true; };
  }, [child]);

  return (
    <ParentPage title="Timetable" subtitle="Weekly class timetable" kids={kids}>
      {state.loading ? <Loader /> : state.error ? (
        <p className="text-center text-red-500 py-12">{state.error}</p>
      ) : state.days.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">No timetable added for this class yet.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {state.days.map((d) => (
            <div key={d.day} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <h2 className="font-semibold text-gray-900 capitalize mb-2">{d.day}</h2>
              <ul className="divide-y divide-gray-100">
                {d.periods.map((p) => (
                  <li key={`${p.start}-${p.subject}`} className="flex items-center gap-3 py-2 text-sm">
                    <span className="w-24 shrink-0 text-gray-500">{p.start}–{p.end}</span>
                    <span className="font-medium text-gray-900">{p.subject}</span>
                    {p.teacher && <span className="ml-auto text-xs text-gray-500">{p.teacher.firstName} {p.teacher.lastName}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </ParentPage>
  );
};

export default ParentTimetable;
