import { NavLink } from "react-router-dom";
import { ExternalLink, LogOut } from "lucide-react";
import { adminNavigation } from "../../../config/adminNavigation.js";

export default function AdminTopbar({ name, onLogout }) {
  return <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
    <div className="flex h-20 items-center justify-between gap-3 px-4 sm:px-8">
      <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-600">Anukode Studio</p><p className="mt-1 text-sm font-bold text-slate-800">Admin workspace</p></div>
      <div className="flex items-center gap-4">
        <a href="/" target="_blank" rel="noreferrer" className="hidden items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-600 sm:flex">View site<ExternalLink size={14} /><span className="sr-only"> (new tab)</span></a>
        <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-50 text-sm font-bold text-blue-700" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
          <span className="hidden text-sm font-semibold text-slate-700 sm:block">{name}</span>
        </div>
        <button type="button" onClick={onLogout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Sign out"><LogOut size={18} /></button>
      </div>
    </div>
    <nav aria-label="Mobile admin navigation" className="overflow-x-auto border-t border-slate-100 px-3 lg:hidden">
      <div className="flex min-w-max gap-1 py-2">{adminNavigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === "/admin"}
        className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-600"}`}><Icon size={15} aria-hidden="true" />{label}</NavLink>)}</div>
    </nav>
  </header>;
}
