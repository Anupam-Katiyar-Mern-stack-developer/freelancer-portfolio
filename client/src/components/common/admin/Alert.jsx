import { CircleAlert, CircleCheck } from "lucide-react";

export default function Alert({ children, variant = "error", action, className = "" }) {
  if (!children) return null;
  const success = variant === "success";
  const Icon = success ? CircleCheck : CircleAlert;
  return <div role={success ? "status" : "alert"} className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${success ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"} ${className}`}>
    <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
    <div className="min-w-0 flex-1 leading-6">{children}</div>
    {action}
  </div>;
}
