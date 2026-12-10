import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { reportCardApi } from '../../api/reportCardApi';
import { selectUser } from '../../store/slices/authSlice';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import { classOptions } from '../../utils/teacherClasses';
import { getAcademicYearOptions, getCurrentAcademicYear } from '../../utils/formatters';
import { gradeFor } from '../../utils/grading';

const MONTHS = [6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4];
const monthName = (m) => new Date(2000, m - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
const TERM_LABEL = { term1: '1st Term', term2: '2nd Term' };
const REMARKS = [['conduct', 'Conduct', 30], ['specialDevelopment', 'Special development', 80], ['hobbies', 'Interest / Hobbies', 80], ['advice', 'Advice', 80]];

const buildForm = (data, subjects, termKey, defaultMax) => {
  const { card } = data;
  const term = card.terms[termKey] || {};
  const saved = Object.fromEntries((term.subjects || []).map((s) => [s.name, s]));
  return {
    subjects: subjects.map((name) => ({
      name,
      maxMarks: saved[name] ? saved[name].maxMarks ?? '' : defaultMax[name] ?? '',
      marksObtained: saved[name]?.marksObtained ?? '',
      grade: saved[name]?.grade || '',
    })),
    ...Object.fromEntries(REMARKS.map(([key]) => [key, term[key] || ''])),
    height: card.height,
    weight: card.weight,
    promotedTo: card.promotedTo,
    promotedDivision: card.promotedDivision,
    reopeningDate: card.reopeningDate?.slice(0, 10) || '',
    overrides: Object.fromEntries(card.attendanceOverrides.map((o) => [o.month, { present: o.present, total: o.total }])),
  };
};

const CardForm = ({ student, academicYear, termKey, meta, defaultMax, onClose, onSaved }) => {
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    reportCardApi.getStudent(student._id, { academicYear })
      .then((res) => {
        setData(res.data.data);
        setForm(buildForm(res.data.data, meta.subjects, termKey, defaultMax));
      })
      .catch((err) => { toast.error(err.response?.data?.message || 'Could not load the card'); onClose(); });
  }, [student._id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!form) return <Loader />;

  const termLocked = !!data.card.terms[termKey]?.publishedAt;
  const yearLocked = !!data.card.terms.term2?.publishedAt;
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const setSubject = (i, patch) => set({ subjects: form.subjects.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const setOverride = (month, patch) => set({ overrides: { ...form.overrides, [month]: { ...form.overrides[month], ...patch } } });

  const save = async (e) => {
    e.preventDefault();
    if (saving) return;
    const body = { academicYear };
    if (!termLocked) {
      body.term = {
        key: termKey,
        subjects: form.subjects,
        ...Object.fromEntries(REMARKS.map(([key]) => [key, form[key]])),
      };
    }
    if (!yearLocked) {
      body.details = {
        height: form.height,
        weight: form.weight,
        promotedTo: form.promotedTo,
        promotedDivision: form.promotedDivision,
        reopeningDate: form.reopeningDate,
        // A month is overridden only when both figures are filled in
        attendanceOverrides: MONTHS.filter((m) => {
          const o = form.overrides[m];
          return o && o.present !== '' && o.present != null && o.total !== '' && o.total != null;
        }).map((m) => ({ month: m, present: Number(form.overrides[m].present), total: Number(form.overrides[m].total) })),
      };
    }
    setSaving(true);
    try {
      const res = await reportCardApi.saveStudent(student._id, body);
      toast.success(res.data.message);
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const textField = (key, label, disabled, maxLength = 20, type = 'text') => (
    <div key={key}>
      <label className="label">{label}</label>
      <input type={type} className="input-field disabled:bg-gray-100" disabled={disabled} maxLength={maxLength}
        value={form[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </div>
  );

  return (
    <form onSubmit={save} className="space-y-4">
      {termLocked && (
        <p className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
          The {TERM_LABEL[termKey]} is published and locked. Ask the office to unpublish it to make changes.
        </p>
      )}
      <fieldset disabled={termLocked} className="space-y-4">
        <p className="text-sm text-gray-500">
          Enter marks and the maximum to get the grade automatically. For subjects without marks, leave marks blank and pick a grade.
        </p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="py-1">Subject</th><th>Marks</th><th>Out of</th><th>Grade</th>
            </tr>
          </thead>
          <tbody>
            {form.subjects.map((s, i) => {
              const auto = gradeFor(s.marksObtained, s.maxMarks);
              return (
                <tr key={s.name}>
                  <td className="py-1 pr-2 font-medium text-gray-900">{s.name}</td>
                  <td className="pr-2">
                    <input type="number" min="0" max={s.maxMarks || undefined} step="0.5" inputMode="decimal" aria-label={`${s.name} marks`}
                      className="input-field !px-2 !w-20" value={s.marksObtained} onChange={(e) => setSubject(i, { marksObtained: e.target.value })} />
                  </td>
                  <td className="pr-2">
                    <input type="number" min="1" inputMode="numeric" aria-label={`${s.name} maximum`}
                      className="input-field !px-2 !w-20" value={s.maxMarks} onChange={(e) => setSubject(i, { maxMarks: e.target.value })} />
                  </td>
                  <td>
                    {s.marksObtained !== '' ? <span className="font-semibold">{auto || '-'}</span> : (
                      <select className="input-field !px-2 !w-20" aria-label={`${s.name} grade`} value={s.grade}
                        onChange={(e) => setSubject(i, { grade: e.target.value })}>
                        <option value="">-</option>
                        {meta.grades.map((g) => <option key={g} value={g}>{g}</option>)}
                      </select>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {REMARKS.map(([key, label, max]) => textField(key, label, termLocked, max))}
        </div>
      </fieldset>

      <fieldset disabled={yearLocked} className="border-t pt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {textField('height', 'Height', yearLocked)}
          {textField('weight', 'Weight', yearLocked)}
          {termKey === 'term2' && (
            <>
              {textField('promotedTo', 'Promoted to standard', yearLocked)}
              {textField('promotedDivision', 'Division', yearLocked, 10)}
              {textField('reopeningDate', 'School will reopen on', yearLocked, undefined, 'date')}
            </>
          )}
        </div>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-primary-700">Type in attendance for earlier months</summary>
          <p className="text-xs text-gray-500 my-2">Only for months not marked in the app. Blank months use the app&apos;s attendance.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MONTHS.map((m) => (
              <div key={m} className="flex items-center gap-1 text-sm">
                <span className="w-9 text-gray-500">{monthName(m)}</span>
                <input type="number" min="0" max="31" placeholder="Present" className="input-field !px-2" value={form.overrides[m]?.present ?? ''}
                  onChange={(e) => setOverride(m, { present: e.target.value })} />
                <input type="number" min="0" max="31" placeholder="Days" className="input-field !px-2" value={form.overrides[m]?.total ?? ''}
                  onChange={(e) => setOverride(m, { total: e.target.value })} />
              </div>
            ))}
          </div>
        </details>
      </fieldset>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <button type="button" onClick={onClose} className="btn-secondary">Close</button>
        {!(termLocked && yearLocked) && (
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
        )}
      </div>
    </form>
  );
};

const TeacherReportCard = () => {
  const user = useSelector(selectUser);
  const options = useMemo(() => classOptions(user?.assignedClasses), [user]);
  const [selected, setSelected] = useState(options[0]?.value || '');
  const [academicYear, setAcademicYear] = useState(getCurrentAcademicYear());
  const [termKey, setTermKey] = useState('term1');
  const [meta, setMeta] = useState(null);
  const [roster, setRoster] = useState(null);
  const [open, setOpen] = useState(null);
  const [reload, setReload] = useState(0);

  const current = options.find((o) => o.value === selected);

  useEffect(() => {
    reportCardApi.getMeta().then((res) => setMeta(res.data.data)).catch(() => toast.error('Could not load subjects'));
  }, []);

  useEffect(() => { setRoster(null); }, [selected, academicYear]);

  useEffect(() => {
    if (!current) return undefined;
    let stale = false;
    reportCardApi.getClass({ academicYear, class: current.class, section: current.section || undefined })
      .then((res) => { if (!stale) setRoster(res.data.data); })
      .catch((err) => { if (!stale) toast.error(err.response?.data?.message || 'Could not load the class'); });
    return () => { stale = true; };
  }, [current, academicYear, reload]);

  if (options.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
        <p className="text-gray-500">No classes are assigned to you yet. Please contact the school office.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Report Cards</h1>
        <p className="text-gray-500">Fill in each student&apos;s card. Parents see a term after the office publishes it.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 max-w-2xl">
        <select className="input-field" value={selected} onChange={(e) => setSelected(e.target.value)}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select className="input-field" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)}>
          {getAcademicYearOptions().map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select className="input-field" value={termKey} onChange={(e) => setTermKey(e.target.value)}>
          {Object.entries(TERM_LABEL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>

      {!roster || !meta ? <Loader /> : roster.rows.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">No students in this class.</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y max-w-2xl">
          {roster.rows.map((r) => {
            const status = r.terms[termKey];
            return (
              <button key={r.student._id} onClick={() => setOpen(r.student)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm hover:bg-gray-50">
                <span className="w-8 text-gray-400">{r.rollNumber || '-'}</span>
                <span className="font-medium text-gray-900">{r.student.firstName} {r.student.lastName}</span>
                <span className={`ml-auto px-2 py-0.5 rounded-full text-xs font-medium ${
                  status.publishedAt ? 'bg-green-100 text-green-800' : status.entered ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  {status.publishedAt ? 'Published' : status.entered ? 'Filled' : 'Not started'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <Modal isOpen={!!open} onClose={() => setOpen(null)} size="lg"
        title={open ? `${open.firstName} ${open.lastName} — ${TERM_LABEL[termKey]}` : ''}>
        {open && roster && meta && (
          <CardForm student={open} academicYear={academicYear} termKey={termKey} meta={meta}
            defaultMax={roster.defaultMax[termKey]} onClose={() => setOpen(null)}
            onSaved={() => { setOpen(null); setReload((n) => n + 1); }} />
        )}
      </Modal>
    </div>
  );
};

export default TeacherReportCard;
