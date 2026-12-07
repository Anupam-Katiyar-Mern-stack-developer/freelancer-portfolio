import { useState } from "react";
import { Copy, Check } from "lucide-react";
import AdminButton from "./AdminButton.jsx";
import Alert from "./Alert.jsx";

export default function PrivateLink({ link, title = "Private link ready" }) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  if (!link) return null;
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setError(""); }
    catch { setError("Could not copy. Select the link and copy it manually."); }
  }
  return <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
    <p className="text-sm font-bold text-blue-900">{title}</p>
    <div className="mt-2 flex items-start gap-3"><code className="min-w-0 flex-1 break-all text-xs leading-6 text-blue-800">{link}</code>
      <AdminButton variant="secondary" onClick={copy} aria-label="Copy private link">{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy"}</AdminButton>
    </div>
    <Alert className="mt-3">{error}</Alert>
  </div>;
}
