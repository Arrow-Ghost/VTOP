import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

/**
 * Faculty-specific state management
 * Handles teaching dashboard, attendance, marks, content upload
 */

// Fetch faculty profile
export const fetchFacultyProfile = createAsyncThunk(
  'faculty/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/faculty/me');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch profile');
    }
  }
);

// Fetch students for a subject
export const fetchSubjectStudents = createAsyncThunk(
  'faculty/fetchSubjectStudents',
  async (subjectCode, { rejectWithValue }) => {
    try {
      const response = await api.get(`/attendance/subject/${subjectCode}`);
      return { subjectCode, students: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch students');
    }
  }
);

// Update attendance
export const updateAttendance = createAsyncThunk(
  'faculty/updateAttendance',
  async ({ studentId, subjectCode, percentage }, { rejectWithValue }) => {
    try {
      const response = await api.post('/attendance', {
        studentId,
        subjectCode,
        percentage,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update attendance');
    }
  }
);

// Add/Update marks
export const addMarks = createAsyncThunk(
  'faculty/addMarks',
  async ({ studentId, subjectCode, marks, grade }, { rejectWithValue }) => {
    try {
      const response = await api.post('/marks', {
        studentId,
        subjectCode,
        marks,
        grade,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to add marks');
    }
  }
);

// Fetch marks for a subject
export const fetchSubjectMarks = createAsyncThunk(
  'faculty/fetchSubjectMarks',
  async (subjectCode, { rejectWithValue }) => {
    try {
      const response = await api.get(`/marks/subject/${subjectCode}`);
      return { subjectCode, marks: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch marks');
    }
  }
);

// Upload course content
export const uploadContent = createAsyncThunk(
  'faculty/uploadContent',
  async ({ subjectCode, file, description }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('subjectCode', subjectCode);
      if (description) formData.append('description', description);

      const response = await api.post('/content', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to upload content');
    }
  }
);

// Fetch course content for a subject
export const fetchSubjectContent = createAsyncThunk(
  'faculty/fetchSubjectContent',
  async (subjectCode, { rejectWithValue }) => {
    try {
      const response = await api.get(`/content/subject/${subjectCode}`);
      return { subjectCode, content: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch content');
    }
  }
);

// Delete course content
export const deleteContent = createAsyncThunk(
  'faculty/deleteContent',
  async (contentId, { rejectWithValue }) => {
    try {
      await api.delete(`/content/${contentId}`);
      return contentId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete content');
    }
  }
);

const initialState = {
  profile: null,
  subjectStudents: {},
  subjectMarks: {},
  subjectContent: {},
  loading: false,
  error: null,
};

const facultySlice = createSlice({
  name: 'faculty',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch profile
      .addCase(fetchFacultyProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      // Fetch subject students
      .addCase(fetchSubjectStudents.fulfilled, (state, action) => {
        state.subjectStudents[action.payload.subjectCode] = action.payload.students;
      })
      // Update attendance
      .addCase(updateAttendance.fulfilled, (state, action) => {
        const { subjectCode, studentId } = action.payload.attendance;
        const students = state.subjectStudents[subjectCode];
        if (students) {
          const student = students.find((s) => s.student.id === studentId);
          if (student) {
            student.attendance = action.payload.attendance;
          }
        }
      })
      // Add marks
      .addCase(addMarks.fulfilled, (state, action) => {
        const { subjectCode } = action.payload.mark;
        if (state.subjectMarks[subjectCode]) {
          const existingIndex = state.subjectMarks[subjectCode].findIndex(
            (m) => m.studentId === action.payload.mark.studentId
          );
          if (existingIndex >= 0) {
            state.subjectMarks[subjectCode][existingIndex] = action.payload.mark;
          } else {
            state.subjectMarks[subjectCode].push(action.payload.mark);
          }
        }
      })
      // Fetch subject marks
      .addCase(fetchSubjectMarks.fulfilled, (state, action) => {
        state.subjectMarks[action.payload.subjectCode] = action.payload.marks;
      })
      // Upload content
      .addCase(uploadContent.fulfilled, (state, action) => {
        const { subjectCode } = action.payload.content;
        if (!state.subjectContent[subjectCode]) {
          state.subjectContent[subjectCode] = [];
        }
        state.subjectContent[subjectCode].unshift(action.payload.content);
      })
      // Fetch subject content
      .addCase(fetchSubjectContent.fulfilled, (state, action) => {
        state.subjectContent[action.payload.subjectCode] = action.payload.content;
      })
      // Delete content
      .addCase(deleteContent.fulfilled, (state, action) => {
        Object.keys(state.subjectContent).forEach((subjectCode) => {
          state.subjectContent[subjectCode] = state.subjectContent[subjectCode].filter(
            (c) => c.id !== action.payload
          );
        });
      });
  },
});

export const { clearError } = facultySlice.actions;
export default facultySlice.reducer;

