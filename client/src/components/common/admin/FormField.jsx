import { useId } from "react";

export default function FormField({ label, hint, error, as = "input", className = "", id, children, ...props }) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const Control = as;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-slate-700">
        {label}{props.required && <span className="ml-1 text-red-600" aria-hidden="true">*</span>}
      </label>
      <Control {...props} id={inputId} aria-invalid={!!error} aria-describedby={error || hint ? `${inputId}-help` : undefined}
        className={`input focus-visible:outline-2 focus-visible:outline-blue-600 ${as === "textarea" ? "min-h-28 resize-y" : ""} ${error ? "border-red-400" : ""}`}>
        {children}
      </Control>
      {(error || hint) && <p id={`${inputId}-help`} className={`mt-1.5 text-xs leading-5 ${error ? "text-red-600" : "text-slate-500"}`}>{error || hint}</p>}
    </div>
  );
}
