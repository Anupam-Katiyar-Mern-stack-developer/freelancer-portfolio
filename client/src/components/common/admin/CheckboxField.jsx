import { useId } from "react";

export default function CheckboxField({ label, hint, className = "", ...props }) {
  const id = useId();
  return <div className={className}>
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
      <input {...props} id={id} type="checkbox" className="h-4 w-4 rounded accent-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" />
      {label}
    </label>
    {hint && <p className="mt-1 ml-7 text-xs text-slate-500">{hint}</p>}
  </div>;
}
