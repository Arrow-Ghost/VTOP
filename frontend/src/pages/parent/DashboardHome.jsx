import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStudentProfile } from '../../store/slices/studentSlice';
import { motion } from 'framer-motion';
import { FiUser, FiCalendar, FiBarChart2, FiEye } from 'react-icons/fi';

/**
 * Parent Dashboard Home
 * Overview of child's academic information (read-only)
 */
const ParentDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.student);

  useEffect(() => {
    if (user?.parent?.studentId) {
      dispatch(fetchStudentProfile(user.parent.studentId));
    }
  }, [dispatch, user]);

  const stats = [
    {
      title: 'Child Name',
      value: profile?.registrationNumber || 'N/A',
      icon: FiUser,
      color: 'bg-blue-500',
      isText: true,
    },
    {
      title: 'Program',
      value: profile?.program || 'N/A',
      icon: FiCalendar,
      color: 'bg-green-500',
      isText: true,
    },
    {
      title: 'Semester',
      value: profile?.semester || 'N/A',
      icon: FiBarChart2,
      color: 'bg-yellow-500',
    },
    {
      title: 'Credits',
      value: profile?.creditsTaken || 0,
      icon: FiEye,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Parent Dashboard</h1>
        <p className="text-gray-400">View your child's academic information</p>
      </div>

      <div className="card bg-primary-600/10 border-primary-500/50 p-4 mb-6">
        <p className="text-primary-400 text-sm">
          <strong>Note:</strong> You have read-only access to your child's academic data.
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
              className="card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">{stat.title}</p>
                  <p className={`${stat.isText ? 'text-xl' : 'text-3xl'} font-bold text-white`}>
                    {stat.value}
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
    </div>
  );
};

export default ParentDashboard;

