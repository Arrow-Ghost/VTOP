import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMarks } from '../../store/slices/studentSlice';

/**
 * Parent Marks Page
 * View child's marks and grades (read-only)
 */
const Marks = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { marks } = useSelector((state) => state.student);

  useEffect(() => {
    if (user?.parent?.studentId) {
      dispatch(fetchMarks(user.parent.studentId));
    }
  }, [dispatch, user]);

  const getGradeColor = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'text-green-400';
    if (grade === 'B+' || grade === 'B') return 'text-blue-400';
    if (grade === 'C+' || grade === 'C') return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Child's Marks & Grades</h1>
        <p className="text-gray-400">Academic performance (read-only)</p>
      </div>

      <div className="card">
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
    </div>
  );
};

export default Marks;

