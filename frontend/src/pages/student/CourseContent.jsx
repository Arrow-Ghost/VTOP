import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRegistrations } from '../../store/slices/studentSlice';
import { fetchCourseContent } from '../../store/slices/studentSlice';
import api from '../../utils/api';
import { FiDownload, FiFile } from 'react-icons/fi';

/**
 * Course Content Page
 * Download course materials uploaded by faculty
 */
const CourseContent = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { registrations, courseContent } = useSelector((state) => state.student);
  const [selectedSubject, setSelectedSubject] = useState('');

  useEffect(() => {
    if (user?.student?.id) {
      dispatch(fetchRegistrations(user.student.id));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (selectedSubject) {
      dispatch(fetchCourseContent(selectedSubject));
    }
  }, [dispatch, selectedSubject]);

  const handleDownload = (fileUrl, fileName) => {
    window.open(`${import.meta.env.VITE_API_URL.replace('/api', '')}${fileUrl}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Course Content</h1>
        <p className="text-gray-400">Download course materials</p>
      </div>

      <div className="card">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">Select Subject</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="input-field"
          >
            <option value="">Choose subject...</option>
            {registrations.map((reg) => (
              <option key={reg.subjectCode} value={reg.subjectCode}>
                {reg.subject.code} - {reg.subject.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedSubject && (
        <div className="card">
          <h2 className="text-xl font-bold text-white mb-4">Available Content</h2>
          {courseContent.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No content available for this subject</p>
          ) : (
            <div className="space-y-3">
              {courseContent.map((content) => (
                <div
                  key={content.id}
                  className="p-4 border border-dark-border rounded-lg flex justify-between items-center"
                >
                  <div className="flex items-center space-x-3">
                    <FiFile className="w-8 h-8 text-primary-400" />
                    <div>
                      <h3 className="font-semibold text-white">{content.fileName}</h3>
                      {content.description && (
                        <p className="text-sm text-gray-400 mt-1">{content.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Uploaded by {content.faculty?.user?.username} on{' '}
                        {new Date(content.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownload(content.fileUrl, content.fileName)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <FiDownload className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseContent;

