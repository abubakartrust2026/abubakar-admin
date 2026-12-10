import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import { noticeApi } from '../api/reportCardApi';
import { selectUser } from '../store/slices/authSlice';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import NoticeList from '../components/common/NoticeList';
import { getTodayISO } from '../utils/formatters';
import { CLASS_ORDER, formatClassLabel } from '../utils/teacherClasses';

const blank = () => ({ type: 'notice', title: '', body: '', startDate: getTodayISO(), endDate: '', classes: [] });

// Everyone reads this page; only the admin can post
const Notices = () => {
  const isAdmin = useSelector(selectUser)?.role === 'admin';
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    noticeApi.getAll({ limit: 100 })
      .then((res) => setNotices(res.data.data))
      .catch(() => setError('Could not load notices. Please refresh the page.'));
  }, []);

  useEffect(load, [load]);

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const { _id, ...data } = form;
      const res = _id ? await noticeApi.update(_id, data) : await noticeApi.create(data);
      toast.success(res.data.message);
      setForm(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save the notice');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    try {
      await noticeApi.delete(id);
      toast.success('Notice deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const edit = (n) => setForm({
    _id: n._id, type: n.type, title: n.title, body: n.body || '', classes: n.classes,
    startDate: n.startDate.slice(0, 10), endDate: n.endDate?.slice(0, 10) || '',
  });

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notices &amp; Holidays</h1>
          <p className="text-gray-500">Announcements from the school</p>
        </div>
        {isAdmin && (
          <button onClick={() => setForm(blank())} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> New Notice
          </button>
        )}
      </div>

      {error ? <p className="text-center text-red-500 py-12">{error}</p> : !notices ? <Loader /> : notices.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">No notices yet.</div>
      ) : (
        <NoticeList notices={notices} actions={isAdmin ? (n) => (
          <>
            <button onClick={() => edit(n)} className="p-1.5 hover:bg-gray-100 rounded" title="Edit">
              <HiOutlinePencil className="h-4 w-4 text-blue-500" />
            </button>
            <button onClick={() => remove(n._id)} className="p-1.5 hover:bg-gray-100 rounded" title="Delete">
              <HiOutlineTrash className="h-4 w-4 text-red-500" />
            </button>
          </>
        ) : undefined} />
      )}

      <Modal isOpen={!!form} onClose={() => setForm(null)} title={form?._id ? 'Edit Notice' : 'New Notice'}>
        {form && (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Type</label>
              <select className="input-field" value={form.type} onChange={(e) => set({ type: e.target.value })}>
                <option value="notice">Notice</option>
                <option value="holiday">Holiday</option>
              </select>
            </div>
            <div>
              <label className="label">Title *</label>
              <input className="input-field" required maxLength={150} value={form.title} onChange={(e) => set({ title: e.target.value })} />
            </div>
            <div>
              <label className="label">Details</label>
              <textarea className="input-field" rows={4} maxLength={2000} value={form.body} onChange={(e) => set({ body: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Date *</label>
                <input type="date" className="input-field" required value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} />
              </div>
              <div>
                <label className="label">Until (optional)</label>
                <input type="date" className="input-field" min={form.startDate} value={form.endDate} onChange={(e) => set({ endDate: e.target.value })} />
              </div>
            </div>
            <div>
              <p className="label">For classes (leave all unticked for the whole school)</p>
              <div className="flex flex-wrap gap-3">
                {CLASS_ORDER.map((c) => (
                  <label key={c} className="flex items-center gap-1 text-sm">
                    <input type="checkbox" checked={form.classes.includes(c)}
                      onChange={(e) => set({ classes: e.target.checked ? [...form.classes, c] : form.classes.filter((x) => x !== c) })} />
                    {formatClassLabel(c)}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button type="button" onClick={() => setForm(null)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default Notices;
