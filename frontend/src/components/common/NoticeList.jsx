import { formatDate } from '../../utils/formatters';
import { formatClassLabel } from '../../utils/teacherClasses';

const NoticeList = ({ notices, actions }) => (
  <div className="space-y-3">
    {notices.map((n) => (
      <div key={n._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`px-2 py-0.5 rounded-full font-medium ${n.type === 'holiday' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
            {n.type === 'holiday' ? 'Holiday' : 'Notice'}
          </span>
          <span className="text-gray-500">
            {formatDate(n.startDate)}{n.endDate && n.endDate !== n.startDate && ` – ${formatDate(n.endDate)}`}
          </span>
          {n.classes.length > 0 && <span className="text-gray-400">· {n.classes.map(formatClassLabel).join(', ')}</span>}
          {actions && <span className="ml-auto flex gap-1">{actions(n)}</span>}
        </div>
        <p className="font-medium text-gray-900 mt-2">{n.title}</p>
        {n.body && <p className="text-sm text-gray-600 mt-1 whitespace-pre-line break-words">{n.body}</p>}
      </div>
    ))}
  </div>
);

export default NoticeList;
