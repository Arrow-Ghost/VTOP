import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAttendance } from '../../store/slices/studentSlice';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

/**
 * Parent Attendance Page
 * View child's attendance (read-only)
 */
const Attendance = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { attendance } = useSelector((state) => state.student);

  useEffect(() => {
    if (user?.parent?.studentId) {
      dispatch(fetchAttendance(user.parent.studentId));
    }
  }, [dispatch, user]);

  const getAttendanceColor = (percentage) => {
    if (percentage >= 75) return 'text-green-400';
    if (percentage >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Child's Attendance</h1>
        <p className="text-gray-400">Attendance records (read-only)</p>
      </div>

      <div className="card">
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
    </div>
  );
};

export default Attendance;

