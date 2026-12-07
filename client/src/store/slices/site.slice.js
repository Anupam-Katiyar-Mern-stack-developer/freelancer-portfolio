import { createSlice } from "@reduxjs/toolkit";
import { fetchSiteData } from "../thunks/site.thunks.js";

const siteSlice = createSlice({
  name: "site",
  initialState: { data: null, loading: false, error: null, requestId: null, fetchedAt: null },
  reducers: {},
  extraReducers(builder) {
    builder.addCase(fetchSiteData.pending, (state, action) => {
      state.loading = true;
      state.error = null;
      state.requestId = action.meta.requestId;
    });
    builder.addCase(fetchSiteData.fulfilled, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      state.loading = false;
      state.data = action.payload;
      state.fetchedAt = Date.now();
    });
    builder.addCase(fetchSiteData.rejected, (state, action) => {
      if (state.requestId !== action.meta.requestId) return;
      state.loading = false;
      state.error = action.meta.aborted ? null : action.payload?.message || action.error.message;
    });
  },
});

export default siteSlice.reducer;
