import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

/**
 * Login Page
 * Handles user authentication with username, password, and CAPTCHA simulation
 */
const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    captcha: '',
  });

  // Simple CAPTCHA simulation (in production, use a proper CAPTCHA service)
  const [captchaValue] = useState(() => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    return { question: `${num1} + ${num2}`, answer: num1 + num2 };
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate CAPTCHA
    if (parseInt(formData.captcha) !== captchaValue.answer) {
      toast.error('CAPTCHA verification failed');
      return;
    }

    try {
      const result = await dispatch(login({ username: formData.username, password: formData.password }));
      if (result.type === 'auth/login/fulfilled') {
        toast.success('Login successful!');
        navigate('/dashboard');
      } else {
        toast.error(result.payload || 'Login failed');
      }
    } catch (err) {
      toast.error('An error occurred during login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-bg via-dark-surface to-dark-bg p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="card w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">VTOP Portal</h1>
          <p className="text-gray-400">University Portal System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              value={formData.username}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your username"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your password"
            />
          </div>

          <div>
            <label htmlFor="captcha" className="block text-sm font-medium text-gray-300 mb-2">
              CAPTCHA: {captchaValue.question} = ?
            </label>
            <input
              id="captcha"
              name="captcha"
              type="number"
              required
              value={formData.captcha}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter answer"
            />
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          <p>Demo Credentials:</p>
          <p className="mt-2">Admin: admin / password123</p>
          <p>Student: student1 / password123</p>
          <p>Faculty: faculty1 / password123</p>
          <p>Parent: parent1 / password123</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;

