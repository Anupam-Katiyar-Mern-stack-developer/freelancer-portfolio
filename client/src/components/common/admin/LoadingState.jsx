export default function LoadingState({ label = "Loading records…" }) {
  return <div role="status" aria-live="polite" className="space-y-3 p-6">
    <span className="sr-only">{label}</span>
    {[1, 2, 3].map(row => <div key={row} className="h-12 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />)}
  </div>;
}
