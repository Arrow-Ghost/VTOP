import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers, createUser, updateUserStatus } from '../../store/slices/adminSlice';
import { fetchStudents, createStudent } from '../../store/slices/studentSlice';
import { fetchFaculty, createFaculty } from '../../store/slices/facultySlice';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit, FiUserCheck, FiUserX } from 'react-icons/fi';

/**
 * User Management Page
 * Allows admin to create users and manage their accounts
 */
const UserManagement = () => {
  const dispatch = useDispatch();
  const { users } = useSelector((state) => state.admin);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    role: 'STUDENT',
  });

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const result = await dispatch(createUser(formData));
      if (result.type === 'admin/createUser/fulfilled') {
        toast.success('User created successfully');
        setShowCreateModal(false);
        setFormData({ username: '', password: '', email: '', role: 'STUDENT' });
        
        // Create profile based on role
        if (formData.role === 'STUDENT') {
          // In real app, admin would provide registration number, program, semester
          toast.success('Please create student profile separately');
        } else if (formData.role === 'FACULTY') {
          // In real app, admin would provide faculty ID and department
          toast.success('Please create faculty profile separately');
        }
      } else {
        toast.error(result.payload || 'Failed to create user');
      }
    } catch (error) {
      toast.error('Failed to create user');
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      const result = await dispatch(updateUserStatus({ userId, status: newStatus }));
      if (result.type === 'admin/updateUserStatus/fulfilled') {
        toast.success(`User ${newStatus.toLowerCase()}`);
      } else {
        toast.error(result.payload || 'Failed to update status');
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">User Management</h1>
          <p className="text-gray-400">Create and manage user accounts</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <FiPlus className="w-5 h-5" />
          <span>Create User</span>
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className="px-2 py-1 bg-primary-600/20 text-primary-400 rounded text-xs">
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        user.status === 'ACTIVE'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      onClick={() => handleStatusToggle(user.id, user.status)}
                      className={`p-2 rounded ${
                        user.status === 'ACTIVE'
                          ? 'text-red-400 hover:bg-red-500/20'
                          : 'text-green-400 hover:bg-green-500/20'
                      }`}
                    >
                      {user.status === 'ACTIVE' ? (
                        <FiUserX className="w-5 h-5" />
                      ) : (
                        <FiUserCheck className="w-5 h-5" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card w-full max-w-md"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Create New User</h2>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="input-field"
                >
                  <option value="STUDENT">Student</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="PARENT">Parent</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="btn-primary flex-1">
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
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

export default UserManagement;

