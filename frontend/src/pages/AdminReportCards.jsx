import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { reportCardApi } from '../api/reportCardApi';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';
import ReportCardSheet from '../components/reportCard/ReportCardSheet';
import { getAcademicYearOptions, getCurrentAcademicYear } from '../utils/formatters';
import { CLASS_ORDER, formatClassLabel } from '../utils/teacherClasses';

const TERMS = [['term1', '1st Term'], ['term2', '2nd Term']];

const badge = (status) => {
  if (status.publishedAt) return ['Published', 'bg-green-100 text-green-800'];
  if (status.entered) return ['Filled', 'bg-blue-100 text-blue-800'];
  return ['Not started', 'bg-gray-100 text-gray-600'];
};

const AdminReportCards = () => {
  const [cls, setCls] = useState('1');
  const [section, setSection] = useState('');
  const [academicYear, setAcademicYear] = useState(getCurrentAcademicYear());
  const [rows, setRows] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => { setRows(null); }, [cls, section, academicYear]);

  useEffect(() => {
    let stale = false;
    reportCardApi.getClass({ academicYear, class: cls, section: section.trim() || undefined })
      .then((res) => { if (!stale) setRows(res.data.data.rows); })
      .catch((err) => { if (!stale) toast.error(err.response?.data?.message || 'Could not load the class'); });
    return () => { stale = true; };
  }, [cls, section, academicYear, reload]);

  const publish = async (term, label, on) => {
    const who = `${formatClassLabel(cls)}${section.trim() ? ` - ${section.trim()}` : ''}`;
    const question = on
      ? `Publish the ${label} report cards of ${who} to parents? Teachers will not be able to edit them afterwards.`
      : `Hide the ${label} report cards of ${who} from parents?`;
    if (!window.confirm(question)) return;
    setBusy(true);
    try {
      const res = await reportCardApi.publish({ academicYear, class: cls, section: section.trim(), term, publish: on });
      toast.success(res.data.message);
      setReload((n) => n + 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  const view = async (studentId) => {
    try {
      const res = await reportCardApi.getStudent(studentId, { academicYear });
      setPreview(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load the card');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Report Cards</h1>
        <p className="text-gray-500">Check what teachers have filled in, then publish each term to parents.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 max-w-2xl">
        <select className="input-field" value={cls} onChange={(e) => setCls(e.target.value)}>
          {CLASS_ORDER.map((c) => <option key={c} value={c}>{formatClassLabel(c)}</option>)}
        </select>
        <input className="input-field" placeholder="Section (blank = all)" value={section} onChange={(e) => setSection(e.target.value)} />
        <select className="input-field" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {getAcademicYearOptions().map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {!rows ? <Loader /> : rows.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">No students in this class.</div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            {TERMS.map(([key, label]) => {
              const filled = rows.filter((r) => r.terms[key].entered).length;
              const published = rows.filter((r) => r.terms[key].publishedAt).length;
              return (
                <div key={key} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                  <p className="font-semibold text-gray-900">{label}</p>
                  <p className="text-sm text-gray-500 mb-3">{filled}/{rows.length} filled · {published} published</p>
                  <div className="flex gap-2">
                    <button disabled={busy || filled === published} onClick={() => publish(key, label, true)}
                      className="btn-primary text-sm disabled:opacity-50">Publish</button>
                    <button disabled={busy || published === 0} onClick={() => publish(key, label, false)}
                      className="btn-secondary text-sm disabled:opacity-50">Unpublish</button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Roll', 'Student', '1st Term', '2nd Term', ''].map((h) => (
                    <th key={h} className="text-left py-3 px-4 font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((r) => (
                  <tr key={r.student._id}>
                    <td className="py-2 px-4 text-gray-400">{r.rollNumber || '-'}</td>
                    <td className="py-2 px-4 font-medium text-gray-900">{r.student.firstName} {r.student.lastName}</td>
                    {TERMS.map(([key]) => {
                      const [text, color] = badge(r.terms[key]);
                      return <td key={key} className="py-2 px-4"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{text}</span></td>;
                    })}
                    <td className="py-2 px-4 text-right">
                      <button onClick={() => view(r.student._id)} className="text-primary-700 font-medium">Preview</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal isOpen={!!preview} onClose={() => setPreview(null)} title="Report card preview" size="xl">
        {preview && <ReportCardSheet data={preview} />}
      </Modal>
    </div>
  );
};

export default AdminReportCards;
