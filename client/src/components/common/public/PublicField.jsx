import { useId } from "react";

export default function PublicField({ label, as = "input", error, fullWidth, children, ...props }) {
  const id = useId();
  const Control = as;
  return <div className={`public-field ${fullWidth ? "public-field-full" : ""}`}><label htmlFor={id}>{label}{props.required ? " *" : ""}</label><Control {...props} id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}>{children}</Control>{error && <small id={`${id}-error`}>{error}</small>}</div>;
}
