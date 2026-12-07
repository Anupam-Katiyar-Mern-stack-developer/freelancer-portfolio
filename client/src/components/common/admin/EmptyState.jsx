import { Inbox } from "lucide-react";

export default function EmptyState({ title = "No records yet", description = "New records will appear here.", action }) {
  return <div className="flex flex-col items-center px-5 py-12 text-center">
    <div className="mb-4 rounded-2xl bg-slate-100 p-3"><Inbox size={25} className="text-slate-400" aria-hidden="true" /></div>
    <h3 className="font-bold text-slate-800">{title}</h3>
    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>;
}
