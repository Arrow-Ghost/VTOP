import { Link, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { motion } from 'framer-motion';
import {
  FiHome,
  FiUsers,
  FiBook,
  FiCalendar,
  FiFileText,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiUser,
  FiClock,
  FiDownload,
  FiUpload,
  FiEdit,
  FiEye,
} from 'react-icons/fi';

/**
 * Sidebar Navigation Component
 * Role-specific navigation menu
 */
const Sidebar = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logout());
    window.location.href = '/login';
  };

  // Role-specific menu items
  const menuItems = {
    ADMIN: [
      { path: '/admin/dashboard', label: 'Dashboard', icon: FiHome },
      { path: '/admin/users', label: 'User Management', icon: FiUsers },
      { path: '/admin/revaluation', label: 'Re-evaluation', icon: FiEdit },
    ],
    STUDENT: [
      { path: '/student/dashboard', label: 'Dashboard', icon: FiHome },
      { path: '/student/registration', label: 'Course Registration', icon: FiBook },
      { path: '/student/timetable', label: 'Timetable', icon: FiCalendar },
      { path: '/student/academics', label: 'Academics', icon: FiBarChart2 },
      { path: '/student/revaluation', label: 'Re-evaluation', icon: FiEdit },
      { path: '/student/content', label: 'Course Content', icon: FiDownload },
    ],
    FACULTY: [
      { path: '/faculty/dashboard', label: 'Dashboard', icon: FiHome },
      { path: '/faculty/subjects', label: 'My Subjects', icon: FiBook },
      { path: '/faculty/attendance', label: 'Attendance', icon: FiClock },
      { path: '/faculty/marks', label: 'Marks', icon: FiFileText },
      { path: '/faculty/content', label: 'Course Content', icon: FiUpload },
    ],
    PARENT: [
      { path: '/parent/dashboard', label: 'Dashboard', icon: FiHome },
      { path: '/parent/timetable', label: 'Timetable', icon: FiCalendar },
      { path: '/parent/attendance', label: 'Attendance', icon: FiEye },
      { path: '/parent/marks', label: 'Marks', icon: FiBarChart2 },
    ],
  };

  const items = menuItems[user?.role] || [];

  return (
    <motion.aside
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-64 bg-dark-surface border-r border-dark-border min-h-screen fixed left-0 top-0 flex flex-col"
    >
      <div className="p-6 border-b border-dark-border">
        <h1 className="text-xl font-bold text-white">VTOP Portal</h1>
        <p className="text-xs text-gray-400 mt-1 capitalize">{user?.role}</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-dark-card'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-dark-border">
        <div className="flex items-center space-x-3 px-4 py-2 mb-2">
          <FiUser className="w-5 h-5 text-gray-400" />
          <div className="flex-1">
            <p className="text-sm text-white">{user?.username}</p>
            <p className="text-xs text-gray-400">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-600/20 hover:text-red-400 transition-colors"
        >
          <FiLogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;

