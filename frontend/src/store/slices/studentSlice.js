import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

/**
 * Student-specific state management
 * Handles course registration, academics, timetable, etc.
 */

// Fetch student profile
export const fetchStudentProfile = createAsyncThunk(
  'student/fetchProfile',
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/students/${studentId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch profile');
    }
  }
);

// Fetch all subjects
export const fetchSubjects = createAsyncThunk(
  'student/fetchSubjects',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/subjects');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch subjects');
    }
  }
);

// Register for a course
export const registerCourse = createAsyncThunk(
  'student/registerCourse',
  async ({ subjectCode, facultyId }, { rejectWithValue }) => {
    try {
      const response = await api.post('/registrations', { subjectCode, facultyId });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Registration failed');
    }
  }
);

// Drop a course
export const dropCourse = createAsyncThunk(
  'student/dropCourse',
  async (registrationId, { rejectWithValue }) => {
    try {
      await api.delete(`/registrations/${registrationId}`);
      return registrationId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to drop course');
    }
  }
);

// Fetch registrations
export const fetchRegistrations = createAsyncThunk(
  'student/fetchRegistrations',
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/registrations/student/${studentId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch registrations');
    }
  }
);

// Fetch timetable
export const fetchTimetable = createAsyncThunk(
  'student/fetchTimetable',
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/timetable/${studentId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch timetable');
    }
  }
);

// Fetch attendance
export const fetchAttendance = createAsyncThunk(
  'student/fetchAttendance',
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/attendance/student/${studentId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch attendance');
    }
  }
);

// Fetch marks
export const fetchMarks = createAsyncThunk(
  'student/fetchMarks',
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/marks/student/${studentId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch marks');
    }
  }
);

// Submit re-evaluation request
export const submitRevaluationRequest = createAsyncThunk(
  'student/submitRevaluation',
  async ({ subjectCode, reason }, { rejectWithValue }) => {
    try {
      const response = await api.post('/revaluation', { subjectCode, reason });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to submit request');
    }
  }
);

// Fetch re-evaluation requests
export const fetchRevaluationRequests = createAsyncThunk(
  'student/fetchRevaluationRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/revaluation');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch requests');
    }
  }
);

// Fetch course content
export const fetchCourseContent = createAsyncThunk(
  'student/fetchCourseContent',
  async (subjectCode, { rejectWithValue }) => {
    try {
      const response = await api.get(`/content/subject/${subjectCode}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch content');
    }
  }
);

const initialState = {
  profile: null,
  subjects: [],
  registrations: [],
  timetable: null,
  attendance: [],
  marks: [],
  revaluationRequests: [],
  courseContent: [],
  loading: false,
  error: null,
};

const studentSlice = createSlice({
  name: 'student',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch profile
      .addCase(fetchStudentProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStudentProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchStudentProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch subjects
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.subjects = action.payload;
      })
      // Register course
      .addCase(registerCourse.fulfilled, (state, action) => {
        state.registrations.push(action.payload.registration);
        if (state.profile) {
          state.profile.creditsTaken += action.payload.registration.subject.credits;
        }
      })
      // Drop course
      .addCase(dropCourse.fulfilled, (state, action) => {
        const droppedReg = state.registrations.find((r) => r.id === action.payload);
        if (droppedReg && state.profile) {
          state.profile.creditsTaken -= droppedReg.subject.credits;
        }
        state.registrations = state.registrations.filter((r) => r.id !== action.payload);
      })
      // Fetch registrations
      .addCase(fetchRegistrations.fulfilled, (state, action) => {
        state.registrations = action.payload;
      })
      // Fetch timetable
      .addCase(fetchTimetable.fulfilled, (state, action) => {
        state.timetable = action.payload;
      })
      // Fetch attendance
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.attendance = action.payload;
      })
      // Fetch marks
      .addCase(fetchMarks.fulfilled, (state, action) => {
        state.marks = action.payload;
      })
      // Submit re-evaluation
      .addCase(submitRevaluationRequest.fulfilled, (state, action) => {
        state.revaluationRequests.unshift(action.payload.request);
      })
      // Fetch re-evaluation requests
      .addCase(fetchRevaluationRequests.fulfilled, (state, action) => {
        state.revaluationRequests = action.payload;
      })
      // Fetch course content
      .addCase(fetchCourseContent.fulfilled, (state, action) => {
        state.courseContent = action.payload;
      });
  },
});

export const { clearError } = studentSlice.actions;
export default studentSlice.reducer;

