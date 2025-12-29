import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFacultyProfile } from '../../store/slices/facultySlice';
import { fetchSubjectStudents } from '../../store/slices/facultySlice';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUsers, FiFileText } from 'react-icons/fi';

/**
 * My Subjects Page
 * View all subjects taught by the faculty
 */
const MySubjects = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { profile } = useSelector((state) => state.faculty);

  useEffect(() => {
    dispatch(fetchFacultyProfile());
  }, [dispatch]);

  const handleViewStudents = async (subjectCode) => {
    await dispatch(fetchSubjectStudents(subjectCode));
    navigate(`/faculty/attendance?subject=${subjectCode}`);
  };

  const handleViewMarks = (subjectCode) => {
    navigate(`/faculty/marks?subject=${subjectCode}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">My Subjects</h1>
        <p className="text-gray-400">Subjects you are teaching</p>
      </div>

      {profile?.facultySubjects && profile.facultySubjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profile.facultySubjects.map((fs) => (
            <motion.div
              key={fs.subject.code}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{fs.subject.code}</h3>
                  <p className="text-gray-400 mt-1">{fs.subject.name}</p>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Credits:</span>
                  <span className="text-white">{fs.subject.credits}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Slot:</span>
                  <span className="text-primary-400">{fs.subject.slot}</span>
                </div>

                <div className="flex space-x-2 pt-4 border-t border-dark-border">
                  <button
                    onClick={() => handleViewStudents(fs.subject.code)}
                    className="btn-primary flex-1 flex items-center justify-center space-x-2"
                  >
                    <FiUsers className="w-4 h-4" />
                    <span>Attendance</span>
                  </button>
                  <button
                    onClick={() => handleViewMarks(fs.subject.code)}
                    className="btn-secondary flex-1 flex items-center justify-center space-x-2"
                  >
                    <FiFileText className="w-4 h-4" />
                    <span>Marks</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-400">No subjects assigned</p>
        </div>
      )}
    </div>
  );
};

export default MySubjects;

