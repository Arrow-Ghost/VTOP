import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAttendance, fetchMarks } from '../../store/slices/studentSlice';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

/**
 * Academics Page
 * View marks, grades, and attendance
 */
const Academics = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { attendance, marks } = useSelector((state) => state.student);
  const [activeTab, setActiveTab] = useState('marks');

  useEffect(() => {
    if (user?.student?.id) {
      dispatch(fetchAttendance(user.student.id));
      dispatch(fetchMarks(user.student.id));
    }
  }, [dispatch, user]);

  const getGradeColor = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'text-green-400';
    if (grade === 'B+' || grade === 'B') return 'text-blue-400';
    if (grade === 'C+' || grade === 'C') return 'text-yellow-400';
    return 'text-red-400';
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 75) return 'text-green-400';
    if (percentage >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Academics</h1>
        <p className="text-gray-400">View your academic performance</p>
      </div>

      <div className="flex space-x-2 border-b border-dark-border">
        <button
          onClick={() => setActiveTab('marks')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'marks'
              ? 'text-primary-400 border-b-2 border-primary-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Marks & Grades
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'attendance'
              ? 'text-primary-400 border-b-2 border-primary-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Attendance
        </button>
      </div>

      {activeTab === 'marks' && (
        <div className="card">
          <h2 className="text-xl font-bold text-white mb-4">Marks & Grades</h2>
          {marks.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No marks available</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Subject Code</th>
                    <th>Subject Name</th>
                    <th>Marks</th>
                    <th>Grade</th>
                    <th>Faculty</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((mark) => (
                    <tr key={mark.id}>
                      <td>{mark.subject.code}</td>
                      <td>{mark.subject.name}</td>
                      <td>{mark.marks}</td>
                      <td>
                        <span className={getGradeColor(mark.grade)}>{mark.grade}</span>
                      </td>
                      <td>{mark.faculty?.user?.username}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="card">
          <h2 className="text-xl font-bold text-white mb-4">Attendance</h2>
          {attendance.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No attendance records</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Subject Code</th>
                    <th>Subject Name</th>
                    <th>Attendance %</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((att) => (
                    <tr key={att.id}>
                      <td>{att.subject.code}</td>
                      <td>{att.subject.name}</td>
                      <td>
                        <span className={getAttendanceColor(att.percentage)}>
                          {att.percentage.toFixed(1)}%
                        </span>
                      </td>
                      <td>
                        {att.percentage >= 75 ? (
                          <span className="flex items-center text-green-400">
                            <FiTrendingUp className="w-4 h-4 mr-1" />
                            Good
                          </span>
                        ) : (
                          <span className="flex items-center text-red-400">
                            <FiTrendingDown className="w-4 h-4 mr-1" />
                            Low
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Academics;

