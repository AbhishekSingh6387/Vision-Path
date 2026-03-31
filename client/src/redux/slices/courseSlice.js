import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance.js";

export const fetchCourses = createAsyncThunk("courses/fetchAll", async (params, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get("/courses", { params });
    return res.data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

export const fetchCourseById = createAsyncThunk("courses/fetchOne", async (id, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get(`/courses/${id}`);
    return res.data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

const courseSlice = createSlice({
  name: "courses",
  initialState: {
    courses: [], currentCourse: null, total: 0, totalPages: 1,
    loading: false, error: null,
  },
  reducers: {
    clearCurrentCourse: (state) => { state.currentCourse = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.courses;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchCourses.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchCourseById.pending, (state) => { state.loading = true; })
      .addCase(fetchCourseById.fulfilled, (state, action) => { state.loading = false; state.currentCourse = action.payload; })
      .addCase(fetchCourseById.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearCurrentCourse } = courseSlice.actions;
export default courseSlice.reducer;
