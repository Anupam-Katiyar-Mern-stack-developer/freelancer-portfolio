import AdminButton from "./AdminButton.jsx";

export default function FormActions({ label = "Save changes", loading, onCancel, disabled }) {
  return <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 md:col-span-2">
    <AdminButton type="submit" loading={loading} disabled={disabled}>{loading ? "Saving…" : label}</AdminButton>
    {onCancel && <AdminButton variant="secondary" disabled={loading || disabled} onClick={onCancel}>Cancel</AdminButton>}
  </div>;
}
