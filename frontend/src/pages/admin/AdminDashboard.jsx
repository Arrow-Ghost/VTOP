import { Routes, Route } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import DashboardHome from './DashboardHome';
import UserManagement from './UserManagement';
import RevaluationControl from './RevaluationControl';

/**
 * Admin Dashboard Router
 * All admin-related routes
 */
const AdminDashboard = () => {
  return (
    <MainLayout>
      <Routes>
        <Route path="dashboard" element={<DashboardHome />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="revaluation" element={<RevaluationControl />} />
        <Route path="*" element={<DashboardHome />} />
      </Routes>
    </MainLayout>
  );
};

export default AdminDashboard;

