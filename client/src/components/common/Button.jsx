import { Link } from "react-router-dom";
const base="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-extrabold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60";
export default function Button({ to, href, variant="primary", className="", children, ...props }) {
  const styles = variant === "secondary" ? "border border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:text-blue-700" : variant === "dark" ? "bg-[#071633] text-white hover:bg-[#10285a]" : variant === "ghost" ? "text-blue-700 hover:bg-blue-50" : "bg-[#0b6cff] text-white shadow-lg shadow-blue-600/20 hover:-translate-y-0.5 hover:bg-blue-700";
  const cls=`public-button ${base} ${styles} ${className}`;
  if (to) return <Link to={to} className={cls} data-variant={variant} {...props}>{children}</Link>;
  if (href) return <a href={href} className={cls} data-variant={variant} target={href.startsWith("http") ? "_blank":undefined} rel="noreferrer" {...props}>{children}</a>;
  return <button className={cls} data-variant={variant} {...props}>{children}</button>;
}
