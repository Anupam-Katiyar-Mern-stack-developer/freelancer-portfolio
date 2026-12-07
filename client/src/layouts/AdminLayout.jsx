import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Suspense } from "react";
import { useDispatch } from "react-redux";
import { logoutAdmin } from "../store/thunks/session.thunks.js";
import AdminSidebar from "../components/common/admin/AdminSidebar.jsx";
import AdminTopbar from "../components/common/admin/AdminTopbar.jsx";
import AdminErrorBoundary from "../components/common/admin/AdminErrorBoundary.jsx";
import LoadingState from "../components/common/admin/LoadingState.jsx";
import LeadNotifications from '../components/common/admin/LeadNotifications.jsx';

function getAdminName() {
  try {
    const name = JSON.parse(sessionStorage.getItem("anukode_admin"))?.name;
    return typeof name === "string" && name.trim() ? name : "Admin";
  }
  catch { return "Admin"; }
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const name = getAdminName();

  function logout() {
    dispatch(logoutAdmin());
    navigate("/admin/login", { replace: true });
  }

  return <div className="min-h-screen bg-slate-50">
    <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
    <AdminSidebar onLogout={logout} />
    <div className="lg:pl-64">
      <AdminTopbar name={name} onLogout={logout} />
      <main id="admin-main" className="mx-auto max-w-[1600px] p-4 sm:p-8" tabIndex={-1}>
        <LeadNotifications />
        <AdminErrorBoundary key={location.pathname}>
          <Suspense fallback={<LoadingState />}><Outlet /></Suspense>
        </AdminErrorBoundary>
      </main>
    </div>
  </div>;
}
