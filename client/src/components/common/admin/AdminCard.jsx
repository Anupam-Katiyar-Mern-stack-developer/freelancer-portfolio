export default function AdminCard({ title, description, action, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {(title || action) && <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          {title && <h2 className="text-lg font-bold text-[#071633]">{title}</h2>}
          {description && <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>}
        </div>
        {action}
      </div>}
      {children}
    </section>
  );
}
