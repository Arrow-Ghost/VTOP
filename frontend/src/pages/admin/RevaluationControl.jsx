import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRevaluationRequests, updateRevaluationStatus } from '../../store/slices/adminSlice';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiCheck, FiX } from 'react-icons/fi';

/**
 * Re-evaluation Control Page
 * Admin can approve or reject re-evaluation requests
 */
const RevaluationControl = () => {
  const dispatch = useDispatch();
  const { revaluationRequests, loading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchRevaluationRequests());
  }, [dispatch]);

  const handleStatusUpdate = async (requestId, status) => {
    try {
      const result = await dispatch(updateRevaluationStatus({ requestId, status }));
      if (result.type === 'admin/updateRevaluationStatus/fulfilled') {
        toast.success(`Request ${status.toLowerCase()}`);
      } else {
        toast.error(result.payload || 'Failed to update status');
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      PENDING: 'bg-yellow-500/20 text-yellow-400',
      APPROVED: 'bg-green-500/20 text-green-400',
      REJECTED: 'bg-red-500/20 text-red-400',
    };
    return (
      <span className={`px-2 py-1 rounded text-xs ${colors[status]}`}>{status}</span>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Re-evaluation Control</h1>
        <p className="text-gray-400">Review and manage re-evaluation requests</p>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Subject</th>
                <th>Reason</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-400">
                    Loading...
                  </td>
                </tr>
              ) : revaluationRequests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-gray-400">
                    No re-evaluation requests
                  </td>
                </tr>
              ) : (
                revaluationRequests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.student?.user?.username || 'N/A'}</td>
                    <td>{request.subject?.code} - {request.subject?.name}</td>
                    <td>{request.reason || 'No reason provided'}</td>
                    <td>{new Date(request.createdAt).toLocaleString()}</td>
                    <td>{getStatusBadge(request.status)}</td>
                    <td>
                      {request.status === 'PENDING' && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                            className="p-2 text-green-400 hover:bg-green-500/20 rounded"
                            title="Approve"
                          >
                            <FiCheck className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                            className="p-2 text-red-400 hover:bg-red-500/20 rounded"
                            title="Reject"
                          >
                            <FiX className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RevaluationControl;

