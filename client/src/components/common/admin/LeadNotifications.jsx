import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useReduxQuery from '../../../hooks/useReduxQuery.js';
import { fetchLeadNotifications } from '../../../store/thunks/workflow.thunks.js';

export default function LeadNotifications() {
  const query = useReduxQuery('workflow', fetchLeadNotifications);
  useEffect(() => {
    const timer = setInterval(() => { if (document.visibilityState === 'visible') query.reload(); }, 15000);
    return () => clearInterval(timer);
  }, [query.reload]);
  if (!query.data?.unreadCount) return null;
  return <div role="status" className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
    <strong>{query.data.unreadCount} unread client {query.data.unreadCount === 1 ? 'message' : 'messages'}</strong>
    <div className="mt-2 flex flex-wrap gap-3">{query.data.items.map(item => <Link key={item._id} to={'/admin/leads/' + item._id} className="font-medium underline">{item.name} ({item.unread}) →</Link>)}</div>
  </div>;
}
