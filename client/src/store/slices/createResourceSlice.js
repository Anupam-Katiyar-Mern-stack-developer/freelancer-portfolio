import { createSlice } from "@reduxjs/toolkit";

export const queryKey = args => JSON.stringify(args ?? null);
export const emptyRequest = Object.freeze({ data: null, loading: false, error: "", requestId: null });

export default function createResourceSlice(name, operations, queries = []) {
  return createSlice({
    name,
    initialState: { queries: {}, mutations: {} },
    reducers: {
      clearMutation(state, action) { delete state.mutations[action.payload]; },
    },
    extraReducers(builder) {
      for (const [operation, thunk] of Object.entries(operations)) {
        const isQuery = queries.includes(operation);
        const getRequest = (state, action) => isQuery
          ? state.queries[operation]?.[queryKey(action.meta.arg)]
          : state.mutations[operation];

        builder.addCase(thunk.pending, (state, action) => {
          const request = { ...emptyRequest, ...getRequest(state, action), loading: true, error: "", requestId: action.meta.requestId };
          if (isQuery) {
            state.queries[operation] ??= {};
            state.queries[operation][queryKey(action.meta.arg)] = request;
          } else state.mutations[operation] = request;
        });
        builder.addCase(thunk.fulfilled, (state, action) => {
          const request = getRequest(state, action);
          if (!request || request.requestId !== action.meta.requestId) return;
          request.loading = false;
          // Mutation results stay with the dispatch caller; tokens/files are not cached.
          if (isQuery) request.data = action.payload;
        });
        builder.addCase(thunk.rejected, (state, action) => {
          const request = getRequest(state, action);
          if (!request || request.requestId !== action.meta.requestId) return;
          request.loading = false;
          request.error = action.meta.aborted ? "" : action.payload?.message || action.error.message || "Request failed";
        });
      }
    },
  });
}
