import { useNotifications } from '../../context/NotificationContext';

const ICONS = {
  warning: '⚠️',
  danger: '🚨',
  success: '✅',
  info: 'ℹ️',
};

export default function Notification() {
  const { notifications, removeNotification } = useNotifications();

  if (notifications.length === 0) return null;

  return (
    <div className="notifications" role="alert" aria-live="polite">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`notification notification--${n.type} ${
            n.exiting ? 'notification--exiting' : ''
          }`}
        >
          <span className="notification__icon">{ICONS[n.type]}</span>
          <div className="notification__content">
            <div className="notification__title">{n.title}</div>
            <div className="notification__message">{n.message}</div>
          </div>
          <button
            className="notification__close"
            onClick={() => removeNotification(n.id)}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
