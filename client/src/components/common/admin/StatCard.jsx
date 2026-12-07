export default function StatCard({ label, value, icon: Icon }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      {Icon && <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600"><Icon size={19} aria-hidden="true" /></div>}
    </div>
    <p className="mt-4 text-3xl font-black tracking-tight text-[#071633]">{value ?? "—"}</p>
  </div>;
}
