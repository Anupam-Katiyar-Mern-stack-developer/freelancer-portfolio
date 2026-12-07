import { createAsyncThunk } from "@reduxjs/toolkit";
import { getErrorMessage } from "../../lib/admin.js";

export default function createApiThunk(type, service, options = {}) {
  return createAsyncThunk(type, async (args, { signal, rejectWithValue }) => {
    try { return await service(args, { signal }); }
    catch (error) {
      if (signal.aborted) throw error;
      return rejectWithValue({ message: getErrorMessage(error), status: error.response?.status || null });
    }
  }, options);
}
