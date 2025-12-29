import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchFacultyProfile, fetchSubjectStudents, updateAttendance } from '../../store/slices/facultySlice';
import toast from 'react-hot-toast';
import { FiSave, FiEdit } from 'react-icons/fi';

/**
 * Attendance Page
 * Mark and update student attendance
 */
const Attendance = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const subjectCode = searchParams.get('subject');

  const { profile, subjectStudents } = useSelector((state) => state.faculty);
  const [attendanceData, setAttendanceData] = useState({});
  const [editing, setEditing] = useState({});

  useEffect(() => {
    dispatch(fetchFacultyProfile());
    if (subjectCode) {
      dispatch(fetchSubjectStudents(subjectCode));
    }
  }, [dispatch, subjectCode]);

  useEffect(() => {
    if (subjectCode && subjectStudents[subjectCode]) {
      const data = {};
      subjectStudents[subjectCode].forEach((item) => {
        data[item.student.id] = item.attendance?.percentage || 0;
      });
      setAttendanceData(data);
    }
  }, [subjectCode, subjectStudents]);

  const handleSave = async (studentId) => {
    const percentage = attendanceData[studentId];
    if (percentage < 0 || percentage > 100) {
      toast.error('Attendance must be between 0 and 100');
      return;
    }

    try {
      const result = await dispatch(
        updateAttendance({ studentId, subjectCode, percentage })
      );
      if (result.type === 'faculty/updateAttendance/fulfilled') {
        toast.success('Attendance updated');
        setEditing({ ...editing, [studentId]: false });
      } else {
        toast.error(result.payload || 'Failed to update attendance');
      }
    } catch (error) {
      toast.error('Failed to update attendance');
    }
  };

  const students = subjectCode ? subjectStudents[subjectCode] || [] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Mark Attendance</h1>
        <p className="text-gray-400">
          {subjectCode ? `Subject: ${subjectCode}` : 'Select a subject to view students'}
        </p>
      </div>

      {subjectCode ? (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Attendance %</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-400">
                      No students enrolled
                    </td>
                  </tr>
                ) : (
                  students.map((item) => {
                    const student = item.student;
                    const isEditing = editing[student.id];
                    return (
                      <tr key={student.id}>
                        <td>{student.registrationNumber}</td>
                        <td>{student.user?.username}</td>
                        <td>{student.user?.email}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.1"
                              value={attendanceData[student.id] || 0}
                              onChange={(e) =>
                                setAttendanceData({
                                  ...attendanceData,
                                  [student.id]: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="input-field w-24"
                            />
                          ) : (
                            <span
                              className={
                                (item.attendance?.percentage || 0) >= 75
                                  ? 'text-green-400'
                                  : 'text-red-400'
                              }
                            >
                              {(item.attendance?.percentage || 0).toFixed(1)}%
                            </span>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <button
                              onClick={() => handleSave(student.id)}
                              className="btn-primary flex items-center space-x-2"
                            >
                              <FiSave className="w-4 h-4" />
                              <span>Save</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => setEditing({ ...editing, [student.id]: true })}
                              className="btn-secondary flex items-center space-x-2"
                            >
                              <FiEdit className="w-4 h-4" />
                              <span>Edit</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card text-center py-12">
          <p className="text-gray-400">Please select a subject from My Subjects page</p>
        </div>
      )}
    </div>
  );
};

export default Attendance;

