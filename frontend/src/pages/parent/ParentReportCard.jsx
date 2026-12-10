import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlinePrinter, HiOutlineLockClosed } from 'react-icons/hi';
import { reportCardApi } from '../../api/reportCardApi';
import { useChildren, ParentPage } from '../../components/parent/ChildPicker';
import ReportCardSheet from '../../components/reportCard/ReportCardSheet';
import Loader from '../../components/common/Loader';
import { formatCurrency } from '../../utils/formatters';

const ParentReportCard = () => {
  const kids = useChildren();
  const childId = kids.child?._id;
  const [year, setYear] = useState('');
  const [state, setState] = useState({ loading: true });

  useEffect(() => { setYear(''); }, [childId]);

  useEffect(() => {
    if (!childId) return undefined;
    let stale = false;
    setState({ loading: true });
    reportCardApi.getStudent(childId, year ? { academicYear: year } : {})
      .then((res) => { if (!stale) setState({ data: res.data.data }); })
      .catch(() => { if (!stale) setState({ error: 'Could not load the report card. Please try again.' }); });
    return () => { stale = true; };
  }, [childId, year]);

  const { loading, error, data } = state;

  return (
    <ParentPage title="Report Card" subtitle="Your child's progress report" kids={kids}>
      {loading ? <Loader /> : error ? (
        <p className="text-center text-red-500 py-12">{error}</p>
      ) : (
        <>
          {(data.years.length > 1 || data.card) && (
            <div className="flex flex-wrap items-center gap-3 mb-4 print:hidden">
              {data.years.length > 1 && (
                <select className="input-field !w-auto" value={data.academicYear} onChange={(e) => setYear(e.target.value)}>
                  {data.years.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              )}
              {data.card && (
                <button onClick={() => window.print()} className="btn-primary flex items-center gap-2">
                  <HiOutlinePrinter className="h-5 w-5" /> Print / Save as PDF
                </button>
              )}
            </div>
          )}
          {data.locked ? (
            <div role="alert" className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
              <HiOutlineLockClosed className="h-8 w-8 text-red-500 mx-auto mb-2" />
              <p className="text-red-800 font-medium">
                The report card is on hold: {formatCurrency(data.totalDue)} in fees is overdue.
              </p>
              <p className="text-sm text-red-700 mt-1">
                It will appear here once the payment is recorded. If you have already paid, please contact the school office.
              </p>
              <Link to="/invoices" className="inline-block mt-3 text-sm font-semibold text-red-700 underline">View invoices</Link>
            </div>
          ) : !data.card ? (
            <div className="bg-white rounded-xl shadow-sm border p-8 text-center text-gray-500">
              No report card has been published yet.
            </div>
          ) : (
            <ReportCardSheet data={data} />
          )}
        </>
      )}
    </ParentPage>
  );
};

export default ParentReportCard;
