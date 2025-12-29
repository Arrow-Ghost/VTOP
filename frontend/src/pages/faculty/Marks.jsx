import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchFacultyProfile, fetchSubjectMarks, addMarks } from '../../store/slices/facultySlice';
import { fetchRevaluationRequests } from '../../store/slices/adminSlice';
import toast from 'react-hot-toast';
import { FiSave, FiEdit, FiAlertCircle } from 'react-icons/fi';

/**
 * Marks Page
 * Add and update student marks (only if re-evaluation approved)
 */
const Marks = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const subjectCode = searchParams.get('subject');

  const { profile, subjectMarks } = useSelector((state) => state.faculty);
  const { revaluationRequests } = useSelector((state) => state.admin);
  const [marksData, setMarksData] = useState({});
  const [gradesData, setGradesData] = useState({});
  const [editing, setEditing] = useState({});

  useEffect(() => {
    dispatch(fetchFacultyProfile());
    if (subjectCode) {
      dispatch(fetchSubjectMarks(subjectCode));
      // Also fetch re-evaluation requests to check approval status
      dispatch(fetchRevaluationRequests());
    }
  }, [dispatch, subjectCode]);

  useEffect(() => {
    if (subjectCode && subjectMarks[subjectCode]) {
      const marks = {};
      const grades = {};
      subjectMarks[subjectCode].forEach((mark) => {
        marks[mark.studentId] = mark.marks || 0;
        grades[mark.studentId] = mark.grade || '';
      });
      setMarksData(marks);
      setGradesData(grades);
    }
  }, [subjectCode, subjectMarks]);

  const canEditMarks = (studentId) => {
    const existingMark = subjectMarks[subjectCode]?.find((m) => m.studentId === studentId);
    // If student has no marks yet, can always add
    if (!existingMark || !existingMark.marks) return true;

    // If marks exist, need approved re-evaluation request to edit
    const approvedRequest = revaluationRequests.find(
      (r) => r.studentId === studentId && r.subjectCode === subjectCode && r.status === 'APPROVED'
    );
    return approvedRequest !== undefined;
  };

  const handleSave = async (studentId) => {
    const marks = marksData[studentId];
    const grade = gradesData[studentId];

    if (!marks || marks < 0) {
      toast.error('Invalid marks');
      return;
    }
    if (!grade) {
      toast.error('Grade is required');
      return;
    }

    try {
      const result = await dispatch(
        addMarks({ studentId, subjectCode, marks, grade })
      );
      if (result.type === 'faculty/addMarks/fulfilled') {
        toast.success('Marks updated successfully');
        setEditing({ ...editing, [studentId]: false });
        dispatch(fetchSubjectMarks(subjectCode));
      } else {
        toast.error(result.payload || 'Failed to update marks');
      }
    } catch (error) {
      toast.error('Failed to update marks');
    }
  };

  const students = subjectCode
    ? subjectMarks[subjectCode]?.map((mark) => ({
        ...mark.student,
        existingMark: mark.id ? mark : null, // Only consider it existing if it has an ID
      })) || []
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Manage Marks</h1>
        <p className="text-gray-400">
          {subjectCode ? `Subject: ${subjectCode}` : 'Select a subject to view students'}
        </p>
      </div>

      {subjectCode ? (
        <div className="card">
          <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-lg flex items-start space-x-3">
            <FiAlertCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
            <div className="text-sm text-yellow-400">
              <p className="font-semibold mb-1">Important:</p>
              <p>
                You can only edit marks if there's an approved re-evaluation request. New marks can
                be added anytime.
              </p>
            </div>
          </div>

          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Username</th>
                  <th>Marks</th>
                  <th>Grade</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-400">
                      No students enrolled or no marks added yet
                    </td>
                  </tr>
                ) : (
                  students.map((student) => {
                    const isEditing = editing[student.id];
                    const canEdit = canEditMarks(student.id);
                    return (
                      <tr key={student.id}>
                        <td>{student.registrationNumber}</td>
                        <td>{student.user?.username}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={marksData[student.id] ?? ''}
                              onChange={(e) =>
                                setMarksData({
                                  ...marksData,
                                  [student.id]: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="input-field w-24"
                            />
                          ) : (
                            <span>{student.existingMark?.marks ?? 'N/A'}</span>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              value={gradesData[student.id] || ''}
                              onChange={(e) =>
                                setGradesData({
                                  ...gradesData,
                                  [student.id]: e.target.value.toUpperCase(),
                                })
                              }
                              className="input-field w-20"
                              placeholder="A+"
                            />
                          ) : (
                            <span>{student.existingMark?.grade || 'N/A'}</span>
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
                              disabled={!canEdit && student.existingMark}
                              className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                              title={
                                !canEdit && student.existingMark
                                  ? 'Re-evaluation request must be approved to edit existing marks'
                                  : student.existingMark
                                  ? 'Edit marks'
                                  : 'Add marks'
                              }
                            >
                              <FiEdit className="w-4 h-4" />
                              <span>{student.existingMark ? 'Edit' : 'Add'}</span>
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

export default Marks;

