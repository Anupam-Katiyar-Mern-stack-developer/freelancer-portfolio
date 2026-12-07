import { useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSiteData } from "../store/thunks/site.thunks.js";
import { selectSiteRequest } from "../store/selectors/site.selectors.js";

export default function usePublicSite() {
  const dispatch = useDispatch();
  const request = useSelector(selectSiteRequest);
  const refresh = useCallback(() => dispatch(fetchSiteData({ force: true })), [dispatch]);

  useEffect(() => {
    const load = () => dispatch(fetchSiteData());
    const onVisible = () => { if (document.visibilityState === "visible") load(); };
    load();
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [dispatch]);

  return { ...request, refresh };
}
