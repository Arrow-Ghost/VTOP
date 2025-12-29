import { Routes, Route } from 'react-router-dom';
import MainLayout from '../../components/Layout/MainLayout';
import DashboardHome from './DashboardHome';
import CourseRegistration from './CourseRegistration';
import Timetable from './Timetable';
import Academics from './Academics';
import Revaluation from './Revaluation';
import CourseContent from './CourseContent';

/**
 * Student Dashboard Router
 * All student-related routes
 */
const StudentDashboard = () => {
  return (
    <MainLayout>
      <Routes>
        <Route path="dashboard" element={<DashboardHome />} />
        <Route path="registration" element={<CourseRegistration />} />
        <Route path="timetable" element={<Timetable />} />
        <Route path="academics" element={<Academics />} />
        <Route path="revaluation" element={<Revaluation />} />
        <Route path="content" element={<CourseContent />} />
        <Route path="*" element={<DashboardHome />} />
      </Routes>
    </MainLayout>
  );
};

export default StudentDashboard;

