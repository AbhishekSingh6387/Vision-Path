import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance.js";

export const fetchMyNotes = createAsyncThunk("notes/fetchMy", async (params, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get("/users/notes", { params });
    return res.data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

const noteSlice = createSlice({
  name: "notes",
  initialState: { notes: [], loading: false, error: null },
  reducers: {
    addNote: (state, action) => { state.notes.unshift(action.payload); },
    removeNote: (state, action) => { state.notes = state.notes.filter((n) => n._id !== action.payload); },
    updateNoteInStore: (state, action) => {
      const idx = state.notes.findIndex((n) => n._id === action.payload._id);
      if (idx !== -1) state.notes[idx] = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyNotes.pending, (state) => { state.loading = true; })
      .addCase(fetchMyNotes.fulfilled, (state, action) => { state.loading = false; state.notes = action.payload; })
      .addCase(fetchMyNotes.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { addNote, removeNote, updateNoteInStore } = noteSlice.actions;
export default noteSlice.reducer;
