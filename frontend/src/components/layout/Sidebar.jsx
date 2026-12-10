import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setSidebarOpen } from '../../store/slices/uiSlice';
import {
  HiOutlineHome,
  HiOutlineAcademicCap,
  HiOutlineCalendar,
  HiOutlineBookOpen,
  HiOutlineDocumentReport,
  HiOutlineUserGroup,
  HiOutlineClipboardCheck,
  HiOutlineCurrencyRupee,
  HiOutlineDocumentText,
  HiOutlineCreditCard,
  HiOutlineChartBar,
  HiOutlineArchive,
  HiOutlineCalculator,
  HiOutlineQrcode,
  HiOutlineLockClosed,
  HiOutlineSpeakerphone,
} from 'react-icons/hi';

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const { sidebarOpen } = useSelector((state) => state.ui);
  const dispatch = useDispatch();
  // On phones the menu covers the page, so close it once a link is chosen
  const closeOnPhone = () => {
    if (window.innerWidth < 768) dispatch(setSidebarOpen(false));
  };

  const adminLinks = [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/students', icon: HiOutlineUserGroup, label: 'Students' },
    { to: '/attendance', icon: HiOutlineClipboardCheck, label: 'Attendance' },
    { to: '/fees', icon: HiOutlineCurrencyRupee, label: 'Fee Structure' },
    { to: '/invoices', icon: HiOutlineDocumentText, label: 'Invoices' },
    { to: '/payments', icon: HiOutlineCreditCard, label: 'Payments' },
    { to: '/reports', icon: HiOutlineChartBar, label: 'Reports' },
    { to: '/inventory', icon: HiOutlineArchive, label: 'Inventory' },
    { to: '/accounts', icon: HiOutlineCalculator, label: 'Accounts' },
    { to: '/teachers', icon: HiOutlineAcademicCap, label: 'Teachers' },
    { to: '/timetable', icon: HiOutlineCalendar, label: 'Timetable' },
    { to: '/report-cards', icon: HiOutlineDocumentReport, label: 'Report Cards' },
    { to: '/notices', icon: HiOutlineSpeakerphone, label: 'Notices' },
    { to: '/parent-app', icon: HiOutlineQrcode, label: 'Parent App' },
  ];

  const parentLinks = [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/report-card', icon: HiOutlineDocumentReport, label: 'Report Card' },
    { to: '/attendance', icon: HiOutlineClipboardCheck, label: 'Attendance' },
    { to: '/homework', icon: HiOutlineBookOpen, label: 'Homework' },
    { to: '/timetable', icon: HiOutlineCalendar, label: 'Timetable' },
    { to: '/notices', icon: HiOutlineSpeakerphone, label: 'Notices' },
    { to: '/invoices', icon: HiOutlineDocumentText, label: 'Invoices' },
    { to: '/payments', icon: HiOutlineCreditCard, label: 'Payments' },
    { to: '/change-password', icon: HiOutlineLockClosed, label: 'Change Password' },
  ];

  const teacherLinks = [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/attendance', icon: HiOutlineClipboardCheck, label: 'Attendance' },
    { to: '/students', icon: HiOutlineUserGroup, label: 'My Students' },
    { to: '/homework', icon: HiOutlineBookOpen, label: 'Homework' },
    { to: '/marks', icon: HiOutlineDocumentReport, label: 'Marks' },
    { to: '/timetable', icon: HiOutlineCalendar, label: 'Timetable' },
    { to: '/report-cards', icon: HiOutlineAcademicCap, label: 'Report Cards' },
    { to: '/notices', icon: HiOutlineSpeakerphone, label: 'Notices' },
    { to: '/change-password', icon: HiOutlineLockClosed, label: 'Change Password' },
  ];

  const links = { admin: adminLinks, teacher: teacherLinks }[user?.role] || parentLinks;

  return (
    <aside
      className={`print:hidden fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 transition-all duration-300 z-40 ${
        sidebarOpen ? 'w-64' : 'w-0 -translate-x-full md:w-20 md:translate-x-0'
      }`}
    >
      <div className="flex flex-col h-full py-4 overflow-y-auto scrollbar-thin">
        <nav className="flex-1 px-3 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={closeOnPhone}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <link.icon className="h-5 w-5 flex-shrink-0" />
              {sidebarOpen && <span className="ml-3">{link.label}</span>}
            </NavLink>
          ))}
        </nav>

        {sidebarOpen && (
          <div className="px-4 py-3 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              Abubakar English School
            </p>
            <p className="text-xs text-gray-400 text-center mt-1">v1.0.0</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;