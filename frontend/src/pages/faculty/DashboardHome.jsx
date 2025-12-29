import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFacultyProfile } from '../../store/slices/facultySlice';
import { motion } from 'framer-motion';
import { FiBook, FiUsers, FiFileText, FiUpload } from 'react-icons/fi';

/**
 * Faculty Dashboard Home
 * Overview of teaching responsibilities
 */
const DashboardHome = () => {
  const dispatch = useDispatch();
  const { profile } = useSelector((state) => state.faculty);

  useEffect(() => {
    dispatch(fetchFacultyProfile());
  }, [dispatch]);

  const stats = [
    {
      title: 'Subjects Teaching',
      value: profile?.facultySubjects?.length || 0,
      icon: FiBook,
      color: 'bg-blue-500',
    },
    {
      title: 'Department',
      value: profile?.department || 'N/A',
      icon: FiUsers,
      color: 'bg-green-500',
      isText: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Faculty Dashboard</h1>
        <p className="text-gray-400">
          Welcome, {profile?.facultyId || 'Faculty'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

      {profile?.facultySubjects && profile.facultySubjects.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-bold text-white mb-4">My Subjects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.facultySubjects.map((fs) => (
              <div
                key={fs.subject.code}
                className="p-4 border border-dark-border rounded-lg hover:border-primary-500 transition-colors"
              >
                <h3 className="font-semibold text-white">{fs.subject.code}</h3>
                <p className="text-sm text-gray-400">{fs.subject.name}</p>
                <p className="text-xs text-primary-400 mt-2">Credits: {fs.subject.credits}</p>
                <p className="text-xs text-primary-400">Slot: {fs.subject.slot}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardHome;

