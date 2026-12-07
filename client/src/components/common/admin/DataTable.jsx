import Alert from "./Alert.jsx";
import AdminButton from "./AdminButton.jsx";
import EmptyState from "./EmptyState.jsx";
import LoadingState from "./LoadingState.jsx";

export default function DataTable({ columns, rows = [], loading, error, onRetry, caption, emptyTitle, emptyDescription, rowKey = "_id" }) {
  return <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    {loading ? <LoadingState /> : error ? <div className="p-5"><Alert action={onRetry && <AdminButton variant="ghost" onClick={onRetry}>Retry</AdminButton>}>{error}</Alert></div>
      : rows.length === 0 ? <EmptyState title={emptyTitle} description={emptyDescription} />
      : <div className="overflow-x-auto"><table className="admin-table w-full">
        <caption className="sr-only">{caption || "Records"}</caption>
        <thead><tr>{columns.map(column => <th key={column.key} scope="col" className={column.className}>{column.label}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={typeof rowKey === "function" ? rowKey(row) : row[rowKey]}>
          {columns.map(column => <td key={column.key} className={column.className}>{column.render ? column.render(row) : row[column.key] ?? "—"}</td>)}
        </tr>)}</tbody>
      </table></div>}
  </div>;
}
