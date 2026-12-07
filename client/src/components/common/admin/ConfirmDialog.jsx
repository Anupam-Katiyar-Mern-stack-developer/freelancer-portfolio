import { useEffect, useId, useRef } from "react";
import AdminButton from "./AdminButton.jsx";
import Alert from "./Alert.jsx";

export default function ConfirmDialog({ open, title = "Delete this record?", description = "This action cannot be undone.", confirmLabel = "Delete record", loading, error, onConfirm, onClose }) {
  const ref = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);
  return <dialog ref={ref} aria-labelledby={titleId} aria-describedby={descriptionId}
    onCancel={event => { event.preventDefault(); if (!loading) onClose(); }}
    className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl backdrop:bg-slate-950/50">
    <h2 id={titleId} className="text-lg font-bold text-slate-900">{title}</h2>
    <p id={descriptionId} className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    <Alert className="mt-4">{error}</Alert>
    <div className="mt-6 flex justify-end gap-3">
      <AdminButton autoFocus variant="secondary" onClick={onClose} disabled={loading}>Cancel</AdminButton>
      <AdminButton variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</AdminButton>
    </div>
  </dialog>;
}
