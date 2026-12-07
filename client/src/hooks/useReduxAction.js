import { useCallback, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { emptyRequest } from "../store/slices/createResourceSlice.js";

export default function useReduxAction(module, thunk) {
  const operation = thunk.typePrefix.split("/")[1];
  const dispatch = useDispatch();
  const running = useRef(false);
  const request = useSelector(state => state[module].mutations[operation] || emptyRequest);
  const clearError = useCallback(() => {
    dispatch({ type: `${module}/clearMutation`, payload: operation });
  }, [dispatch, module, operation]);

  useEffect(() => { clearError(); }, [clearError]);

  async function execute(args) {
    if (running.current) return { ok: false };
    running.current = true;
    try {
      const data = await dispatch(thunk(args)).unwrap();
      return { ok: true, data };
    } catch { return { ok: false }; }
    finally { running.current = false; }
  }

  return {
    loading: request.loading,
    error: request.error,
    execute,
    clearError,
  };
}
