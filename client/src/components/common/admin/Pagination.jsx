import AdminButton from "./AdminButton.jsx";

export default function Pagination({ page, total, pageSize = 10, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;
  return <nav aria-label="Table pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
    <p aria-live="polite">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}</p>
    <div className="flex items-center gap-3">
      <AdminButton variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</AdminButton>
      <span>Page {page} of {pages}</span>
      <AdminButton variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</AdminButton>
    </div>
  </nav>;
}
