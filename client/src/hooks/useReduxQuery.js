import { useCallback, useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { emptyRequest, queryKey } from "../store/slices/createResourceSlice.js";

export default function useReduxQuery(module, thunk, args) {
  const operation = thunk.typePrefix.split("/")[1];
  const dispatch = useDispatch();
  const key = queryKey(args);
  const stableArgs = useMemo(() => JSON.parse(key), [key]);
  const pending = useRef(null);
  const request = useSelector(state => state[module].queries[operation]?.[key] || emptyRequest);

  const reload = useCallback(() => {
    pending.current?.abort();
    pending.current = dispatch(thunk(stableArgs));
    return pending.current;
  }, [dispatch, thunk, stableArgs]);

  useEffect(() => {
    reload();
    return () => pending.current?.abort();
  }, [reload]);

  return { ...request, loading: !request.requestId || request.loading, reload };
}
