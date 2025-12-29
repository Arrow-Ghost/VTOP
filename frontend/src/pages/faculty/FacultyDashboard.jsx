import { Routes, Route } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import DashboardHome from './DashboardHome';
import MySubjects from './MySubjects';
import Attendance from './Attendance';
import Marks from './Marks';
import CourseContent from './CourseContent';

/**
 * Faculty Dashboard Router
 * All faculty-related routes
 */
const FacultyDashboard = () => {
  return (
    <MainLayout>
      <Routes>
        <Route path="dashboard" element={<DashboardHome />} />
        <Route path="subjects" element={<MySubjects />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="marks" element={<Marks />} />
        <Route path="content" element={<CourseContent />} />
        <Route path="*" element={<DashboardHome />} />
      </Routes>
    </MainLayout>
  );
};

export default FacultyDashboard;

