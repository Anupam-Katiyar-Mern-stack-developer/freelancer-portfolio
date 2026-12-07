import { useState } from "react";
import { ExternalLink, FileUp } from "lucide-react";
import useReduxAction from "../../../hooks/useReduxAction.js";
import { uploadDocument } from "../../../store/thunks/uploads.thunks.js";
import FormField from "./FormField.jsx";
import Alert from "./Alert.jsx";

export default function ResumeUploadField({ value, onChange, onUploadSaved, onBusyChange, disabled = false }) {
  const upload = useReduxAction("uploads", uploadDocument);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function selectDocument(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > 10 * 1024 * 1024) {
      setError("Resume file must be 10 MB or smaller.");
      return;
    }

    setBusy(true);
    onBusyChange?.(true);
    try {
      const data = new FormData();
      data.append("document", file);
      const result = await upload.execute(data);
      if (!result.ok) {
        setError("");
        return;
      }
      await onUploadSaved(result.data);
    } catch {
      setError("Could not save the resume. Please try again.");
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return <div className="space-y-3 md:col-span-2">
    <FormField label="Resume / CV URL" type="url" value={value || ""} onChange={onChange}
      hint="Paste a public link or upload your PDF, DOC or DOCX file below." />
    <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:border-blue-400 hover:bg-slate-50">
      <FileUp size={17} aria-hidden="true" />
      {busy ? "Uploading and saving…" : "Choose resume file"}
      <input className="sr-only" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        disabled={disabled || busy} onChange={selectDocument} />
    </label>
    {value && <a href={value} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 underline underline-offset-2">
      Open current resume <ExternalLink size={14} aria-hidden="true" />
    </a>}
    <Alert>{upload.error || error}</Alert>
  </div>;
}
