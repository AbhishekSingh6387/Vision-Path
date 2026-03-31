import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance.js";

export const fetchMyDoubts = createAsyncThunk("doubts/fetchMy", async (_, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get("/doubts/my");
    return res.data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

export const fetchDoubtFeed = createAsyncThunk("doubts/fetchFeed", async (params, { rejectWithValue }) => {
  try {
    const res = await axiosInstance.get("/doubts/feed", { params });
    return res.data.data;
  } catch (err) { return rejectWithValue(err.message); }
});

const doubtSlice = createSlice({
  name: "doubts",
  initialState: { myDoubts: [], feed: [], feedTotal: 0, loading: false, error: null },
  reducers: {
    addDoubt: (state, action) => { state.myDoubts.unshift(action.payload); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyDoubts.pending, (state) => { state.loading = true; })
      .addCase(fetchMyDoubts.fulfilled, (state, action) => { state.loading = false; state.myDoubts = action.payload; })
      .addCase(fetchMyDoubts.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchDoubtFeed.pending, (state) => { state.loading = true; })
      .addCase(fetchDoubtFeed.fulfilled, (state, action) => {
        state.loading = false; state.feed = action.payload.doubts; state.feedTotal = action.payload.total;
      })
      .addCase(fetchDoubtFeed.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { addDoubt } = doubtSlice.actions;
export default doubtSlice.reducer;
