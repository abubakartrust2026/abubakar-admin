import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const MainLayout = () => {
  const { sidebarOpen } = useSelector((state) => state.ui);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Sidebar />
      <main
        className={`pt-16 print:pt-0 print:!ml-0 transition-all duration-300 ${
          sidebarOpen ? 'ml-0 md:ml-64' : 'ml-0 md:ml-20'
        }`}
      >
        <div className="p-4 md:p-6 print:p-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default MainLayout;