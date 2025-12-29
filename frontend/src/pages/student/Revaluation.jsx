import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchRevaluationRequests,
  submitRevaluationRequest,
  fetchMarks,
} from '../../store/slices/studentSlice';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiPlus, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi';

/**
 * Re-evaluation Page
 * Submit and track re-evaluation requests
 */
const Revaluation = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { revaluationRequests, marks } = useSelector((state) => state.student);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ subjectCode: '', reason: '' });

  useEffect(() => {
    dispatch(fetchRevaluationRequests());
    if (user?.student?.id) {
      dispatch(fetchMarks(user.student.id));
    }
  }, [dispatch, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const result = await dispatch(
        submitRevaluationRequest({ subjectCode: formData.subjectCode, reason: formData.reason })
      );
      if (result.type === 'student/submitRevaluationRequest/fulfilled') {
        toast.success('Re-evaluation request submitted');
        setShowModal(false);
        setFormData({ subjectCode: '', reason: '' });
        dispatch(fetchRevaluationRequests());
      } else {
        toast.error(result.payload || 'Failed to submit request');
      }
    } catch (error) {
      toast.error('Failed to submit request');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return <FiClock className="w-5 h-5 text-yellow-400" />;
      case 'APPROVED':
        return <FiCheckCircle className="w-5 h-5 text-green-400" />;
      case 'REJECTED':
        return <FiXCircle className="w-5 h-5 text-red-400" />;
      default:
        return null;
    }
  };

  const subjectsWithMarks = marks.filter(
    (m) => !revaluationRequests.some((r) => r.subjectCode === m.subjectCode && r.status === 'PENDING')
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Re-evaluation Requests</h1>
          <p className="text-gray-400">Submit and track your re-evaluation requests</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center space-x-2">
          <FiPlus className="w-5 h-5" />
          <span>New Request</span>
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Reason</th>
                <th>Submitted</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {revaluationRequests.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-gray-400">
                    No re-evaluation requests
                  </td>
                </tr>
              ) : (
                revaluationRequests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      {request.subject?.code} - {request.subject?.name}
                    </td>
                    <td>{request.reason || 'No reason provided'}</td>
                    <td>{new Date(request.createdAt).toLocaleString()}</td>
                    <td>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(request.status)}
                        <span className="capitalize">{request.status}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card w-full max-w-md"
          >
            <h2 className="text-2xl font-bold text-white mb-4">New Re-evaluation Request</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Subject
                </label>
                <select
                  required
                  value={formData.subjectCode}
                  onChange={(e) => setFormData({ ...formData, subjectCode: e.target.value })}
                  className="input-field"
                >
                  <option value="">Choose subject...</option>
                  {subjectsWithMarks.map((mark) => (
                    <option key={mark.subjectCode} value={mark.subjectCode}>
                      {mark.subject.code} - {mark.subject.name} (Current: {mark.marks} marks, {mark.grade})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Reason (Optional)</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="input-field"
                  rows="4"
                  placeholder="Explain why you need re-evaluation..."
                />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="btn-primary flex-1">
                  Submit
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Revaluation;

