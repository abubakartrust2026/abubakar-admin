import { formatDate } from '../../utils/formatters';
import './reportCard.css';

// Matches the school's printed Progress Report: sheet 1 = back + cover, sheet 2 = the two terms

const SUBJECTS = ['English', 'Marathi', 'Urdu', 'Maths', 'E.v.s./ S.s.', 'Science', 'Diniyat', 'Drawing', 'Creativity', 'P.t.'];
const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const GRADE_ROWS = [
  ['91% to 100%', 'A1', '81% to 90%', 'A2', '71% to 80%', 'B1'],
  ['61% to 70%', 'B2', '51% to 60%', 'C1', '41% to 50%', 'C2'],
  ['31% to 40%', 'D', '21% to 30%', 'E1', '20% & below', 'E2'],
];

// A label followed by a value written on a dotted line
const Line = ({ label, value, className = '', long = false }) => (
  <div className={`flex flex-wrap items-end gap-x-1 min-w-0 ${className}`}>
    <span className="shrink-0">{label}</span>
    <span className="rc-line" style={long ? { flexBasis: '9em' } : undefined}>{value}</span>
  </div>
);

const Signatures = ({ labels }) => (
  <div className="flex justify-between gap-2 pt-8 pb-2">
    {labels.map((l) => (
      <div key={l} className="flex-1 text-center">
        <p>{l}</p>
        <p className="border-b border-gray-500 mt-6 mx-3" />
      </div>
    ))}
  </div>
);

const Cover = ({ year, student, card }) => (
  <div className="rc-panel md:order-2 print:order-2">
    <div className="text-center">
      <img src="/logo.png" alt="" className="h-20 w-20 object-contain mx-auto mix-blend-multiply" />
      <p className="rc-title text-3xl leading-none mt-1">ABUBAKAR</p>
      <p className="rc-title text-xl">ENGLISH SCHOOL</p>
      <p className="text-[9px] mt-1">GBB.10, New Bharat Nagar, Near H.P.C.L Colony, Mahul Road, Vashinaka, Chembur, Mumbai - 400 074</p>
      <p className="font-semibold text-[#5a7a2e]">✆ 8779907592 / 9323353888</p>
      <p className="rc-ribbon text-base mt-2">PROGRESS REPORT</p>
    </div>
    <div className="bg-white rounded-xl border border-[#d9cfa5] p-3 mt-2 space-y-2">
      <Line label="Academic year" value={year} className="justify-center mx-auto w-2/3" />
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        <Line label="Standard" value={card.class} />
        <Line label="Division" value={card.section} />
        <Line label="Roll Number" value={card.rollNumber} />
        <Line label="General Register Number" value={student.admissionNumber} />
        <Line label="House" value={student.house} />
        <Line label="Saral Id" value={student.saralId} long />
      </div>
      <Line label="Student Name" value={student.name} />
      <Line label="Father" value={student.fatherName} />
      <div className="grid grid-cols-2 gap-x-3">
        <Line label="Mother tongue" value={student.motherTongue} />
        <Line label="D.O.B" value={student.dateOfBirth ? formatDate(student.dateOfBirth) : ''} />
      </div>
      <Line label="Address of Parents/Guardian" value={student.address} />
      <Line label="Pin" value={student.pin} className="w-1/2 ml-auto" />
      <div className="grid grid-cols-3 gap-x-3">
        <Line label="Weight" value={card.weight} />
        <Line label="Height" value={card.height} />
        <Line label="Blood group" value={student.bloodGroup} />
      </div>
      <Line label="Mob" value={student.mobile} />
    </div>
  </div>
);

const Back = ({ card, attendance }) => (
  <div className="rc-panel md:order-1 print:order-1">
    <table className="rc-table rc-fixed text-center">
      <tbody>
        <tr className="rc-red">
          <td className="!w-[19%] text-[8px] font-bold">MONTHS</td>
          {attendance.map((m) => <td key={m.month} className="text-[9px]">{MONTHS[m.month]}</td>)}
        </tr>
        <tr>
          <td className="rc-tan text-[7px] font-bold">ATTENDANCE</td>
          {attendance.map((m) => (
            <td key={m.month} className="h-8 text-[9px] leading-tight">
              {m.total > 0 && <>{m.present}<br /><span className="text-gray-500">/{m.total}</span></>}
            </td>
          ))}
        </tr>
      </tbody>
    </table>

    <div className="grid grid-cols-2 gap-2 mt-3">
      {['1ST SEMESTER', '2ND SEMESTER'].map((title) => (
        <div key={title}>
          <p className="text-center font-bold text-[#9b2c12] mb-1">{title}</p>
          <table className="rc-table">
            <tbody>
              {["Teacher's Sign.", 'H.M. Sign', "Parent's Sign"].map((l) => (
                <tr key={l}><td className="rc-tan w-1/2 font-semibold">{l}</td><td className="h-6" /></tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>

    <div className="mt-3 space-y-2">
      <div className="flex gap-3">
        <Line label="Promoted to Standard" value={card.promotedTo} className="flex-[2]" />
        <Line label="Division" value={card.promotedDivision} className="flex-1" />
      </div>
      <Line label="School will reopen on" value={card.reopeningDate ? formatDate(card.reopeningDate) : ''} />
    </div>
    <Signatures labels={["Teacher's Sign.", "Parent's Sign.", 'Head Sign.']} />

    <p className="text-center font-bold text-[#9b2c12] mt-2 mb-1">RANGE OF GRADES</p>
    <table className="rc-table text-center text-[9px]">
      <tbody>
        <tr className="rc-green">
          {['MARKS', 'GRADE', 'MARKS', 'GRADE', 'MARKS', 'GRADE'].map((h, i) => <td key={i} className="font-bold">{h}</td>)}
        </tr>
        {GRADE_ROWS.map((row) => (
          <tr key={row[1]}>
            {row.map((cell, i) => <td key={cell} className={i % 2 ? 'font-bold text-[#9b2c12]' : ''}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const subjectText = (s) => {
  if (!s) return '';
  if (s.marksObtained == null) return s.grade;
  return `${s.marksObtained}/${s.maxMarks}  ${s.grade}`;
};

const Remark = ({ title, text }) => (
  <div>
    <p className="rc-green text-center font-bold py-1 text-[9px]">{title}</p>
    <p className="px-1 py-1 min-h-[3.5rem] break-words border-b border-[#d9cfa5]">{text}</p>
  </div>
);

const Term = ({ heading, header, term }) => {
  const bySubject = Object.fromEntries((term?.subjects || []).map((s) => [s.name, s]));
  const summary = term?.summary;
  const hasTotal = summary && summary.total != null;

  return (
    <div className="rc-panel">
      {header}
      <p className="text-center my-3"><span className="rc-ribbon">{heading}</span></p>
      {!term && <p className="text-center text-gray-500 italic mb-2 print:hidden">Not published yet</p>}
      <div className="flex border border-[#d9cfa5]">
        <table className="rc-table w-3/5">
          <tbody>
            <tr className="rc-red font-bold text-center"><td className="h-8">SUBJECT</td><td>MARKS/GRADE</td></tr>
            {SUBJECTS.map((name) => (
              <tr key={name}>
                <td className="h-6 font-serif font-semibold text-xs">{name}</td>
                <td className="text-center whitespace-pre">{subjectText(bySubject[name])}</td>
              </tr>
            ))}
            <tr>
              <td className="rc-red h-8 font-bold text-center">TOTAL</td>
              <td className="text-center font-bold">{hasTotal ? `${summary.total}/${summary.maxTotal}` : ''}</td>
            </tr>
          </tbody>
        </table>
        <div className="w-2/5 flex flex-col">
          <p className="rc-red h-8 flex items-center justify-center font-bold">REMARKS</p>
          <Remark title="SPECIAL DEVELOPMENT" text={term?.specialDevelopment} />
          <Remark title="INTEREST / HOBBIES" text={term?.hobbies} />
          <Remark title="ADVICE" text={term?.advice} />
          <table className="rc-table mt-auto">
            <tbody>
              {[['CONDUCT', term?.conduct], ['GRADE', summary?.grade], ['PERCENTAGE', hasTotal ? `${summary.percentage}%` : '']].map(([l, v]) => (
                <tr key={l}><td className="rc-tan h-6 font-bold text-[9px] w-3/5">{l}</td><td className="text-center font-bold">{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Signatures labels={["Teacher's Sign.", "Parent's Sign.", 'Head Sign.']} />
    </div>
  );
};

const ReportCardSheet = ({ data }) => {
  const { academicYear, student, card, attendance } = data;
  return (
    <div className="rc">
      <div className="rc-page">
        <Cover year={academicYear} student={student} card={card} />
        <Back card={card} attendance={attendance} />
      </div>
      <div className="rc-page">
        <Term heading="1ST TERM" term={card.terms.term1} header={<Line label="NAME" value={student.name} />} />
        <Term heading="2ND TERM" term={card.terms.term2} header={(
          <div className="flex gap-3">
            <Line label="ROLL NO" value={card.rollNumber} className="flex-[3]" />
            <Line label="STD" value={`${card.class}${card.section ? ` - ${card.section}` : ''}`} className="flex-[2]" />
          </div>
        )} />
      </div>
    </div>
  );
};

export default ReportCardSheet;
