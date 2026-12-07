import { Search } from "lucide-react";

export default function SearchInput({ value, onChange, label = "Search records", placeholder = "Search…" }) {
  return <div className="relative w-full sm:max-w-xs">
    <Search size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" aria-hidden="true" />
    <input type="search" value={value} onChange={event => onChange(event.target.value)} aria-label={label}
      placeholder={placeholder} className="input !py-2.5 !pl-10 !text-sm" />
  </div>;
}
