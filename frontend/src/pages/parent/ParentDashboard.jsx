import { Routes, Route } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import DashboardHome from './DashboardHome';
import Timetable from './Timetable';
import Attendance from './Attendance';
import Marks from './Marks';

/**
 * Parent Dashboard Router
 * All parent-related routes (read-only access)
 */
const ParentDashboard = () => {
  return (
    <MainLayout>
      <Routes>
        <Route path="dashboard" element={<DashboardHome />} />
        <Route path="timetable" element={<Timetable />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="marks" element={<Marks />} />
        <Route path="*" element={<DashboardHome />} />
      </Routes>
    </MainLayout>
  );
};

export default ParentDashboard;

