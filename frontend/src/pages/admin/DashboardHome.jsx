import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../../store/slices/adminSlice';
import { fetchRevaluationRequests } from '../../store/slices/adminSlice';
import { motion } from 'framer-motion';
import { FiUsers, FiFileText, FiCheckCircle, FiXCircle } from 'react-icons/fi';

/**
 * Admin Dashboard Home
 * Overview statistics and quick actions
 */
const DashboardHome = () => {
  const dispatch = useDispatch();
  const { users, revaluationRequests } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchUsers());
    dispatch(fetchRevaluationRequests());
  }, [dispatch]);

  const stats = [
    {
      title: 'Total Users',
      value: users.length,
      icon: FiUsers,
      color: 'bg-blue-500',
    },
    {
      title: 'Pending Re-evaluations',
      value: revaluationRequests.filter((r) => r.status === 'PENDING').length,
      icon: FiFileText,
      color: 'bg-yellow-500',
    },
    {
      title: 'Approved',
      value: revaluationRequests.filter((r) => r.status === 'APPROVED').length,
      icon: FiCheckCircle,
      color: 'bg-green-500',
    },
    {
      title: 'Rejected',
      value: revaluationRequests.filter((r) => r.status === 'REJECTED').length,
      icon: FiXCircle,
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Manage users and academic processes</p>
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
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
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

export default DashboardHome;

