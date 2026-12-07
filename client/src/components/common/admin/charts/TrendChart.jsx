import { useId, useState } from "react";

export default function TrendChart({ data, metric, formatValue }) {
  const id = useId().replaceAll(":", "");
  const [active, setActive] = useState(null);
  const width = 720, height = 240;
  const left = 62, right = 22, top = 22, bottom = 38;
  const highestValue = Math.max(metric === "revenue" ? 1000 : 4, ...data.map(item => Number(item[metric]) || 0));
  const maximum = metric === "revenue" ? highestValue : Math.ceil(highestValue / 4) * 4;
  const x = index => left + index * (width - left - right) / Math.max(1, data.length - 1);
  const y = value => height - bottom - (value / maximum) * (height - top - bottom);
  const points = data.map((item, index) => `${x(index)},${y(item[metric])}`).join(" ");
  const selected = active !== null && data[active] ? active : data.length - 1;
  const item = data[selected];

  return <div>
    <div aria-live="polite" className="mb-2 flex h-8 items-center gap-3 text-sm">
      <span className="h-2 w-2 rounded-full bg-blue-600" />
      <span className="font-bold text-slate-800">{item ? formatValue(item[metric]) : "—"}</span>
      <span className="text-xs text-slate-400">{item?.key}</span>
    </div>
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible" role="group" aria-label={`Monthly ${metric}. Focus a point for its value.`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity=".2" /><stop offset="100%" stopColor="#3b82f6" stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3, 4].map(tick => {
        const value = maximum * tick / 4;
        return <g key={tick}><line x1={left} x2={width - right} y1={y(value)} y2={y(value)} stroke="#e8edf4" strokeDasharray="4 5" /><text x={left - 12} y={y(value) + 4} textAnchor="end" fill="#94a3b8" fontSize="10">{formatValue(value)}</text></g>;
      })}
      {data.length > 0 && <>
        <path d={`M${left},${height - bottom} L${points.replaceAll(" ", " L")} L${x(data.length - 1)},${height - bottom} Z`} fill={`url(#${id})`} />
        <polyline points={points} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      </>}
      {data.map((month, index) => <g key={month.key}>
        <text x={x(index)} y={height - 12} textAnchor="middle" fill="#94a3b8" fontSize="11">{month.label}</text>
        {selected === index && <line x1={x(index)} x2={x(index)} y1={top} y2={height - bottom} stroke="#93c5fd" strokeDasharray="4 4" />}
        <circle cx={x(index)} cy={y(month[metric])} r={selected === index ? 5 : 3} fill={selected === index ? "#2563eb" : "white"} stroke="#3b82f6" strokeWidth="2" />
        <rect x={x(index) - 18} y={top - 8} width={36} height={height - bottom - top + 16} fill="transparent" tabIndex={0} role="img"
          aria-label={`${month.key}: ${formatValue(month[metric])}`} onFocus={() => setActive(index)} onMouseEnter={() => setActive(index)}
          className="cursor-crosshair focus:outline-2 focus:outline-blue-300" />
      </g>)}
    </svg>
    {!data.some(month => month[metric] > 0) && <p className="mt-2 text-center text-xs text-slate-400">No {metric === "revenue" ? "verified payments" : "enquiries"} in this period yet.</p>}
  </div>;
}
