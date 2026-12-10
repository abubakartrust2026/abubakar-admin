import { useEffect, useState } from 'react';
import { homeworkApi } from '../../api/teacherApi';
import { useChildren, ParentPage } from '../../components/parent/ChildPicker';
import Loader from '../../components/common/Loader';
import { formatDate, getTodayISO } from '../../utils/formatters';

const List = ({ title, items }) => items.length > 0 && (
  <div className="mb-6">
    <h2 className="text-lg font-semibold text-gray-900 mb-3">{title}</h2>
    <div className="space-y-3">
      {items.map((h) => (
        <div key={h._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">{h.subject}</span>
            <span className="text-xs text-gray-500">Due {formatDate(h.dueDate)}</span>
          </div>
          <p className="font-medium text-gray-900 mt-2">{h.title}</p>
          {h.description && <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">{h.description}</p>}
        </div>
      ))}
    </div>
  </div>
);

const ParentHomework = () => {
  const kids = useChildren();
  const child = kids.child;
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    if (!child) return undefined;
    let stale = false;
    setState({ loading: true });
    homeworkApi.getAll({ class: child.class, limit: 100 })
      .then((res) => {
        // Items without a section are for the whole class
        const items = res.data.data.filter((h) => !h.section || h.section === (child.section || ''));
        if (!stale) setState({ items });
      })
      .catch(() => { if (!stale) setState({ error: 'Could not load homework. Please try again.' }); });
    return () => { stale = true; };
  }, [child]);

  const items = state.items || [];
  const today = getTodayISO();
  const upcoming = items.filter((h) => h.dueDate.slice(0, 10) >= today).reverse();
  const earlier = items.filter((h) => h.dueDate.slice(0, 10) < today);

  return (
    <ParentPage title="Homework" subtitle="Homework set by the teachers" kids={kids}>
      {state.loading ? <Loader /> : state.error ? (
        <p className="text-center text-red-500 py-12">{state.error}</p>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">No homework posted yet.</div>
      ) : (
        <div className="max-w-2xl">
          <List title="To do" items={upcoming} />
          <List title="Earlier" items={earlier} />
        </div>
      )}
    </ParentPage>
  );
};

export default ParentHomework;
