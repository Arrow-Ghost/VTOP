import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFacultyProfile, fetchSubjectContent, uploadContent, deleteContent } from '../../store/slices/facultySlice';
import toast from 'react-hot-toast';
import { FiUpload, FiTrash2, FiFile } from 'react-icons/fi';

/**
 * Course Content Page
 * Upload and manage course materials
 */
const CourseContent = () => {
  const dispatch = useDispatch();
  const { profile, subjectContent } = useSelector((state) => state.faculty);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({ file: null, description: '' });

  useEffect(() => {
    dispatch(fetchFacultyProfile());
  }, [dispatch]);

  useEffect(() => {
    if (selectedSubject) {
      dispatch(fetchSubjectContent(selectedSubject));
    }
  }, [dispatch, selectedSubject]);

  const handleFileChange = (e) => {
    setUploadData({ ...uploadData, file: e.target.files[0] });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadData.file) {
      toast.error('Please select a file');
      return;
    }

    try {
      const result = await dispatch(
        uploadContent({
          subjectCode: selectedSubject,
          file: uploadData.file,
          description: uploadData.description,
        })
      );
      if (result.type === 'faculty/uploadContent/fulfilled') {
        toast.success('Content uploaded successfully');
        setShowUploadModal(false);
        setUploadData({ file: null, description: '' });
        dispatch(fetchSubjectContent(selectedSubject));
      } else {
        toast.error(result.payload || 'Failed to upload content');
      }
    } catch (error) {
      toast.error('Failed to upload content');
    }
  };

  const handleDelete = async (contentId) => {
    if (!confirm('Are you sure you want to delete this content?')) return;

    try {
      const result = await dispatch(deleteContent(contentId));
      if (result.type === 'faculty/deleteContent/fulfilled') {
        toast.success('Content deleted');
        dispatch(fetchSubjectContent(selectedSubject));
      } else {
        toast.error(result.payload || 'Failed to delete content');
      }
    } catch (error) {
      toast.error('Failed to delete content');
    }
  };

  const content = selectedSubject ? subjectContent[selectedSubject] || [] : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Course Content</h1>
          <p className="text-gray-400">Upload and manage course materials</p>
        </div>
        {selectedSubject && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <FiUpload className="w-5 h-5" />
            <span>Upload</span>
          </button>
        )}
      </div>

      <div className="card">
        <label className="block text-sm font-medium text-gray-300 mb-2">Select Subject</label>
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="input-field"
        >
          <option value="">Choose subject...</option>
          {profile?.facultySubjects?.map((fs) => (
            <option key={fs.subject.code} value={fs.subject.code}>
              {fs.subject.code} - {fs.subject.name}
            </option>
          ))}
        </select>
      </div>

      {selectedSubject && (
        <div className="card">
          <h2 className="text-xl font-bold text-white mb-4">Uploaded Content</h2>
          {content.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No content uploaded yet</p>
          ) : (
            <div className="space-y-3">
              {content.map((item) => (
                <div
                  key={item.id}
                  className="p-4 border border-dark-border rounded-lg flex justify-between items-center"
                >
                  <div className="flex items-center space-x-3">
                    <FiFile className="w-8 h-8 text-primary-400" />
                    <div>
                      <h3 className="font-semibold text-white">{item.fileName}</h3>
                      {item.description && (
                        <p className="text-sm text-gray-400 mt-1">{item.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Uploaded on {new Date(item.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-red-400 hover:bg-red-500/20 rounded"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card w-full max-w-md">
            <h2 className="text-2xl font-bold text-white mb-4">Upload Content</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">File</label>
                <input
                  type="file"
                  required
                  onChange={handleFileChange}
                  className="input-field"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.rar"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={uploadData.description}
                  onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                  className="input-field"
                  rows="3"
                />
              </div>
              <div className="flex space-x-3">
                <button type="submit" className="btn-primary flex-1">
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseContent;

