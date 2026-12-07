import { useDispatch, useSelector } from "react-redux";
import { fetchSiteData } from "../../../store/thunks/site.thunks.js";

export default function PublicDataState({ empty, children }) {
  const { loading, error, data } = useSelector(state => state.site);
  const dispatch = useDispatch();
  if (!data && (loading || !error)) return <p role="status" className="public-data-state">Gathering the latest work…</p>;
  if (error) return <div className="public-data-state" role="alert"><p>Couldn’t load this section right now.</p><button type="button" onClick={() => dispatch(fetchSiteData({ force: true }))}>Try again</button></div>;
  return empty ? <p className="public-data-state">{children}</p> : null;
}
