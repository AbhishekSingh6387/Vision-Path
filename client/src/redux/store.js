import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice.js";
import courseReducer from "./slices/courseSlice.js";
import doubtReducer from "./slices/doubtSlice.js";
import noteReducer from "./slices/noteSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    courses: courseReducer,
    doubts: doubtReducer,
    notes: noteReducer,
  },
});
