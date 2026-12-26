import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import {
  getNotificationsRequest,
  markNotificationReadRequest,
  markAllNotificationsReadRequest,
} from '../api/notificationApi';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const load = () => {
    getNotificationsRequest().then(({ data }) => {
      setNotifications(data.data.notifications);
      setUnreadCount(data.data.unreadCount);
    });
  };

  useEffect(() => {
    load();
    // Light polling keeps the badge reasonably fresh without a websocket.
    const interval = setInterval(load, 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = () => {
    setOpen((v) => !v);
  };

  const handleItemClick = (notification) => {
    if (!notification.isRead) {
      markNotificationReadRequest(notification._id).then(load);
    }
    setOpen(false);
  };

  const handleMarkAllRead = () => {
    markAllNotificationsReadRequest().then(load);
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={handleOpen} className="btn btn-ghost btn-sm btn-square relative" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-coral px-1 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-line bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-line px-4 py-2">
            <span className="text-sm font-semibold text-ink">Notifications</span>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} className="text-xs text-brand hover:underline">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <p className="p-4 text-center text-sm text-ink/50">No notifications yet.</p>
            )}
            {notifications.map((n) => (
              <Link
                key={n._id}
                to={n.link || '#'}
                onClick={() => handleItemClick(n)}
                className={`block border-b border-line px-4 py-3 text-sm last:border-0 hover:bg-surface ${
                  !n.isRead ? 'bg-brand-light/40' : ''
                }`}
              >
                <p className="font-medium text-ink">{n.title}</p>
                <p className="mt-0.5 text-ink/60">{n.message}</p>
                <p className="specline mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
