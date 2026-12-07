const colors = ["#3b82f6", "#a78bfa", "#34d399", "#fbbf24", "#fb7185", "#22d3ee", "#94a3b8", "#6366f1"];

export default function PipelineChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  let offset = 0;
  return <div className="flex flex-col items-center">
    <div className="relative my-3 h-44 w-44">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img" aria-label={`Client pipeline: ${total} clients. ${data.map(item => `${item.status.replaceAll("_", " ")}: ${item.count}`).join(", ")}`}>
        <circle cx="80" cy="80" r="62" fill="none" stroke="#f1f5f9" strokeWidth="15" />
        {data.map((item, index) => {
          const length = total ? item.count / total * 100 : 0;
          const start = offset; offset += length;
          return <circle key={item.status} cx="80" cy="80" r="62" pathLength="100" fill="none" stroke={colors[index % colors.length]} strokeWidth="15" strokeDasharray={`${Math.max(0, length - 1.5)} ${100 - Math.max(0, length - 1.5)}`} strokeDashoffset={-start}><title>{`${item.status}: ${item.count}`}</title></circle>;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 grid place-content-center text-center"><strong className="text-3xl font-black text-slate-900">{total}</strong><span className="mt-1 text-xs text-slate-400">Total clients</span></div>
    </div>
    <div className="mt-3 w-full space-y-3">{data.length ? data.map((item, index) => <div key={item.status} className="flex items-center justify-between text-xs">
      <span className="flex items-center gap-2 capitalize text-slate-500"><span className="h-2 w-2 rounded-full" style={{ background: colors[index % colors.length] }} />{item.status.replaceAll("_", " ")}</span><span className="font-bold text-slate-800">{item.count}</span>
    </div>) : <p className="text-center text-xs text-slate-400">Your client pipeline will appear here.</p>}</div>
  </div>;
}
