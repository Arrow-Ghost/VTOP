import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

/**
 * Admin-specific state management
 * Handles user management, re-evaluation control
 */

// Fetch all users
export const fetchUsers = createAsyncThunk(
  'admin/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch users');
    }
  }
);

// Create user
export const createUser = createAsyncThunk(
  'admin/createUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post('/users', userData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create user');
    }
  }
);

// Update user status
export const updateUserStatus = createAsyncThunk(
  'admin/updateUserStatus',
  async ({ userId, status }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/users/${userId}/status`, { status });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update status');
    }
  }
);

// Create student profile
export const createStudent = createAsyncThunk(
  'admin/createStudent',
  async (studentData, { rejectWithValue }) => {
    try {
      const response = await api.post('/students', studentData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create student');
    }
  }
);

// Create faculty profile
export const createFaculty = createAsyncThunk(
  'admin/createFaculty',
  async (facultyData, { rejectWithValue }) => {
    try {
      const response = await api.post('/faculty', facultyData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create faculty');
    }
  }
);

// Create parent profile
export const createParent = createAsyncThunk(
  'admin/createParent',
  async (parentData, { rejectWithValue }) => {
    try {
      const response = await api.post('/parents', parentData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create parent');
    }
  }
);

// Fetch all re-evaluation requests
export const fetchRevaluationRequests = createAsyncThunk(
  'admin/fetchRevaluationRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/revaluation');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch requests');
    }
  }
);

// Update re-evaluation status
export const updateRevaluationStatus = createAsyncThunk(
  'admin/updateRevaluationStatus',
  async ({ requestId, status }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/revaluation/${requestId}/status`, { status });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update status');
    }
  }
);

const initialState = {
  users: [],
  revaluationRequests: [],
  loading: false,
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch users
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload;
      })
      // Create user
      .addCase(createUser.fulfilled, (state, action) => {
        state.users.push(action.payload.user);
      })
      // Update user status
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const index = state.users.findIndex((u) => u.id === action.payload.user.id);
        if (index >= 0) {
          state.users[index] = action.payload.user;
        }
      })
      // Fetch re-evaluation requests
      .addCase(fetchRevaluationRequests.fulfilled, (state, action) => {
        state.revaluationRequests = action.payload;
      })
      // Update re-evaluation status
      .addCase(updateRevaluationStatus.fulfilled, (state, action) => {
        const index = state.revaluationRequests.findIndex(
          (r) => r.id === action.payload.request.id
        );
        if (index >= 0) {
          state.revaluationRequests[index] = action.payload.request;
        }
      });
  },
});

export const { clearError } = adminSlice.actions;
export default adminSlice.reducer;

