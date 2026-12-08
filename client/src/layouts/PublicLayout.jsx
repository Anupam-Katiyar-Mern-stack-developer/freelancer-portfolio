import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import PublicHeader from "../components/common/public/PublicHeader.jsx";
import PublicFooter from "../components/common/public/PublicFooter.jsx";
import "../styles/public.css";
import usePublicSite from "../hooks/usePublicSite.js";
import { selectPublicProjects, selectPublicSettings } from "../store/selectors/site.selectors.js";

export default function PublicLayout() {
  const site = usePublicSite();
  const settings = useSelector(selectPublicSettings);
  const projects = useSelector(selectPublicProjects);
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname]);

  return <div id="top" className="public-site">
    <a href="#public-main" className="public-skip-link">Skip to content</a>
    <PublicHeader brandName={settings.brandName} />
    {site.error && <div className="container-shell public-form-message is-error" role="alert">Latest content could not be loaded. <button type="button" onClick={site.refresh}>Try again ↗</button></div>}
    <main id="public-main"><Outlet /></main>
    <PublicFooter settings={settings} projects={projects} />
  </div>;
}
