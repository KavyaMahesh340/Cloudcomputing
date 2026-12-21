import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../lib/api';
import { Notification } from '../types';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const load = async () => {
    const res = await api.get('/notifications');
    setNotifications(res.data.notifications);
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-600 mt-1">Updates on match requests and court bookings.</p>
        </div>
        <button
          onClick={markAllRead}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
        >
          <CheckCheck className="w-4 h-4 text-blue-600" />
          Mark all read
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {notifications.length === 0 && (
          <p className="p-6 text-sm text-slate-500">You have no notifications.</p>
        )}
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 flex items-start justify-between gap-4 ${
              n.isRead ? 'bg-white' : 'bg-blue-50/40'
            }`}
          >
            <div className="flex items-start gap-3">
              <Bell className={`w-4 h-4 mt-1 ${n.isRead ? 'text-slate-400' : 'text-blue-600'}`} />
              <div>
                <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
              </div>
            </div>
            {!n.isRead && (
              <button
                onClick={() => markRead(n.id)}
                className="text-xs text-blue-600 font-medium hover:underline shrink-0"
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
