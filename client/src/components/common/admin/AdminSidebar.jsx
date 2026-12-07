import { NavLink } from "react-router-dom";
import { ExternalLink, LogOut } from "lucide-react";
import Logo from "../Logo.jsx";
import { adminNavigation } from "../../../config/adminNavigation.js";

export default function AdminSidebar({ onLogout }) {
  return <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-[#071633] text-white lg:flex">
    <div className="flex h-20 shrink-0 items-center border-b border-white/10 px-6"><Logo className="h-10 w-auto brightness-0 invert" /></div>
    <p className="px-7 pt-7 pb-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-400">Workspace</p>
    <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3">
      {adminNavigation.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === "/admin"}
        className={({ isActive }) => `mb-1 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-white ${isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}>
        <Icon size={18} aria-hidden="true" />{label}
      </NavLink>)}
    </nav>
    <div className="space-y-1 border-t border-white/10 p-3">
      <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/5"><ExternalLink size={17} />View portfolio<span className="sr-only"> (new tab)</span></a>
      <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-white/5"><LogOut size={17} />Sign out</button>
    </div>
  </aside>;
}
