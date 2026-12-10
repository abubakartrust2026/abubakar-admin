import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { studentApi } from '../../api/studentApi';
import { selectUser } from '../../store/slices/authSlice';
import { formatClassLabel } from '../../utils/teacherClasses';
import Loader from '../common/Loader';

// The logged-in parent's children, with the one currently being viewed
export const useChildren = () => {
  const user = useSelector(selectUser);
  const parentId = user?.id || user?._id;
  const [children, setChildren] = useState([]);
  const [childId, setChildId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    studentApi.getByParent(parentId)
      .then((res) => {
        const active = res.data.data.filter((s) => s.status === 'active');
        setChildren(active);
        setChildId(active[0]?._id || '');
      })
      .catch(() => setError('Could not load your children. Please refresh the page.'))
      .finally(() => setLoading(false));
  }, [parentId]);

  return { children, child: children.find((c) => c._id === childId), setChildId, loading, error };
};

// Page heading plus child tabs; renders the page body only once a child is available
export const ParentPage = ({ title, subtitle, kids, children: body }) => (
  <div>
    <div className="mb-4 print:hidden">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="text-gray-500">{subtitle}</p>
    </div>
    {kids.loading ? <Loader /> : kids.error ? (
      <p className="text-center text-red-500 py-12">{kids.error}</p>
    ) : !kids.child ? (
      <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">No children records found.</div>
    ) : (
      <>
        {kids.children.length > 1 && (
          <div className="flex flex-wrap gap-2 mb-4 print:hidden">
            {kids.children.map((c) => (
              <button key={c._id} onClick={() => kids.setChildId(c._id)}
                className={`px-4 py-2 rounded-full text-sm font-medium border ${
                  c._id === kids.child._id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-700 border-gray-300'
                }`}>
                {c.firstName} · {formatClassLabel(c.class)}
              </button>
            ))}
          </div>
        )}
        {body}
      </>
    )}
  </div>
);
