import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchStudentProfile,
  fetchRegistrations,
  fetchAttendance,
  fetchMarks,
} from '../../store/slices/studentSlice';
import { motion } from 'framer-motion';
import { FiBook, FiCalendar, FiBarChart2, FiCheckCircle } from 'react-icons/fi';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

/**
 * Student Dashboard Home
 * Overview of academic progress
 */
const DashboardHome = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { profile, registrations, attendance, marks } = useSelector((state) => state.student);

  useEffect(() => {
    if (user?.student?.id) {
      dispatch(fetchStudentProfile(user.student.id));
      dispatch(fetchRegistrations(user.student.id));
      dispatch(fetchAttendance(user.student.id));
      dispatch(fetchMarks(user.student.id));
    }
  }, [dispatch, user]);

  const attendanceData = {
    labels: attendance.map((a) => a.subject.code),
    datasets: [
      {
        label: 'Attendance %',
        data: attendance.map((a) => a.percentage),
        backgroundColor: attendance.map((a) =>
          a.percentage >= 75 ? 'rgba(34, 197, 94, 0.5)' : 'rgba(239, 68, 68, 0.5)'
        ),
      },
    ],
  };

  const marksData = {
    labels: marks.map((m) => m.subject.code),
    datasets: [
      {
        label: 'Marks',
        data: marks.map((m) => m.marks),
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
      },
    ],
  };

  const stats = [
    {
      title: 'Registered Courses',
      value: registrations.length,
      icon: FiBook,
      color: 'bg-blue-500',
      onClick: () => navigate('/student/registration'),
    },
    {
      title: 'Credits Taken',
      value: profile?.creditsTaken || 0,
      icon: FiCheckCircle,
      color: 'bg-green-500',
    },
    {
      title: 'Average Attendance',
      value:
        attendance.length > 0
          ? (attendance.reduce((sum, a) => sum + a.percentage, 0) / attendance.length).toFixed(1)
          : 0,
      icon: FiCalendar,
      color: 'bg-yellow-500',
      suffix: '%',
    },
    {
      title: 'Average Marks',
      value:
        marks.length > 0
          ? (marks.reduce((sum, m) => sum + m.marks, 0) / marks.length).toFixed(1)
          : 0,
      icon: FiBarChart2,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Student Dashboard</h1>
        <p className="text-gray-400">
          Welcome, {profile?.registrationNumber || user?.username}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={stat.onClick}
              className={`card ${stat.onClick ? 'cursor-pointer hover:border-primary-500' : ''}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-white">
                    {stat.value}
                    {stat.suffix}
                  </p>
                </div>
                <div className={`${stat.color} p-4 rounded-lg`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {attendance.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-xl font-bold text-white mb-4">Attendance Overview</h2>
            <Bar data={attendanceData} options={{ responsive: true, maintainAspectRatio: true }} />
          </div>
          {marks.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-bold text-white mb-4">Marks Overview</h2>
              <Bar data={marksData} options={{ responsive: true, maintainAspectRatio: true }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardHome;

