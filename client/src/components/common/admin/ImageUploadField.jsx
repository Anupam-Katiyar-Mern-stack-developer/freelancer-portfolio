import { useState } from "react";
import useReduxAction from "../../../hooks/useReduxAction.js";
import { uploadImage } from "../../../store/thunks/uploads.thunks.js";
import FormField from "./FormField.jsx";
import Alert from "./Alert.jsx";
import { resolveImageUrl } from "../../../lib/media.js";

export default function ImageUploadField({ label, folder, value, onChange, onBusyChange, disabled = false }) {
  const upload = useReduxAction("uploads", uploadImage);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function selectImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setBusy(true);
    onBusyChange?.(true);
    try {
      const data = new FormData();
      data.append("image", file);
      data.append("folder", folder);
      const result = await upload.execute(data);
      if (result.ok) await onChange(result.data);
    } catch {
      setError("Could not save the image. Please try again.");
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return <div className="space-y-3 md:col-span-2">
    <FormField label={label} type="file" disabled={disabled || busy}
      hint={busy ? "Uploading, compressing and saving image…" : "Choose a photo. The server automatically compresses it before saving."} onChange={selectImage} />
    {value && <img src={resolveImageUrl(value)} alt={`${label} preview`} className="h-40 max-w-full rounded-xl border border-slate-200 object-contain" />}
    <Alert>{error || upload.error}</Alert>
  </div>;
}
