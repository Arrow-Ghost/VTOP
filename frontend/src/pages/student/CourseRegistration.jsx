import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchSubjects,
  registerCourse,
  dropCourse,
  fetchRegistrations,
} from '../../store/slices/studentSlice';
import { fetchFaculty } from '../../store/slices/facultySlice';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiPlus, FiX, FiAlertCircle } from 'react-icons/fi';

/**
 * Course Registration Page
 * Students can register for courses with slot clash and credit limit validation
 */
const CourseRegistration = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { subjects, registrations } = useSelector((state) => state.student);
  const { profile } = useSelector((state) => state.student);

  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedFaculty, setSelectedFaculty] = useState('');

  useEffect(() => {
    dispatch(fetchSubjects());
    if (user?.student?.id) {
      dispatch(fetchRegistrations(user.student.id));
    }
  }, [dispatch, user]);

  const handleRegister = async () => {
    if (!selectedSubject || !selectedFaculty) {
      toast.error('Please select both subject and faculty');
      return;
    }

    // Check if already registered
    const alreadyRegistered = registrations.some(
      (r) => r.subjectCode === selectedSubject.code
    );
    if (alreadyRegistered) {
      toast.error('You are already registered for this course');
      return;
    }

    try {
      const result = await dispatch(
        registerCourse({ subjectCode: selectedSubject.code, facultyId: selectedFaculty })
      );
      if (result.type === 'student/registerCourse/fulfilled') {
        toast.success('Course registered successfully!');
        setSelectedSubject(null);
        setSelectedFaculty('');
        if (user?.student?.id) {
          dispatch(fetchRegistrations(user.student.id));
        }
      } else {
        toast.error(result.payload || 'Registration failed');
      }
    } catch (error) {
      toast.error('Registration failed');
    }
  };

  const handleDrop = async (registrationId) => {
    if (!confirm('Are you sure you want to drop this course?')) return;

    try {
      const result = await dispatch(dropCourse(registrationId));
      if (result.type === 'student/dropCourse/fulfilled') {
        toast.success('Course dropped successfully');
        if (user?.student?.id) {
          dispatch(fetchRegistrations(user.student.id));
        }
      } else {
        toast.error(result.payload || 'Failed to drop course');
      }
    } catch (error) {
      toast.error('Failed to drop course');
    }
  };

  const availableSubjects = subjects.filter(
    (subj) => !registrations.some((r) => r.subjectCode === subj.code)
  );

  const availableFaculties = selectedSubject
    ? selectedSubject.facultySubjects?.map((fs) => fs.faculty) || []
    : [];

  const creditsRemaining = 27 - (profile?.creditsTaken || 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Course Registration</h1>
        <p className="text-gray-400">
          Register for courses (Max 27 credits) - Credits remaining: {creditsRemaining}
        </p>
      </div>

      {creditsRemaining <= 0 && (
        <div className="card bg-yellow-500/10 border-yellow-500/50 flex items-center space-x-3">
          <FiAlertCircle className="w-6 h-6 text-yellow-400" />
          <p className="text-yellow-400">You have reached the maximum credit limit (27 credits)</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Courses */}
        <div className="card">
          <h2 className="text-xl font-bold text-white mb-4">Available Courses</h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {availableSubjects.map((subject) => (
              <motion.div
                key={subject.code}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedSubject?.code === subject.code
                    ? 'border-primary-500 bg-primary-500/10'
                    : 'border-dark-border hover:border-primary-500/50'
                }`}
                onClick={() => {
                  setSelectedSubject(subject);
                  setSelectedFaculty('');
                }}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-white">{subject.code}</h3>
                    <p className="text-sm text-gray-400">{subject.name}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-xs text-gray-400">Credits: {subject.credits}</span>
                      <span className="text-xs text-primary-400">Slot: {subject.slot}</span>
                    </div>
                  </div>
                </div>
                {selectedSubject?.code === subject.code && (
                  <div className="mt-4 space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Select Faculty:
                    </label>
                    <select
                      value={selectedFaculty}
                      onChange={(e) => setSelectedFaculty(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Choose faculty...</option>
                      {availableFaculties.map((faculty) => (
                        <option key={faculty.id} value={faculty.id}>
                          {faculty.user.username} ({faculty.department})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={handleRegister}
                      disabled={!selectedFaculty || creditsRemaining < (selectedSubject?.credits || 0)}
                      className="btn-primary w-full mt-2"
                    >
                      <FiPlus className="inline w-4 h-4 mr-2" />
                      Register
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Registered Courses */}
        <div className="card">
          <h2 className="text-xl font-bold text-white mb-4">Registered Courses</h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {registrations.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No registered courses</p>
            ) : (
              registrations.map((reg) => (
                <motion.div
                  key={reg.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 border border-dark-border rounded-lg"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-white">{reg.subject.code}</h3>
                      <p className="text-sm text-gray-400">{reg.subject.name}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <span className="text-xs text-gray-400">
                          Credits: {reg.subject.credits}
                        </span>
                        <span className="text-xs text-primary-400">Slot: {reg.slot}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Faculty: {reg.faculty?.user?.username}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDrop(reg.id)}
                      className="p-2 text-red-400 hover:bg-red-500/20 rounded"
                    >
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseRegistration;

