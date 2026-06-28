import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Check, Clock, FileText, Video, BookOpen, AlertCircle } from "lucide-react";

import { getStudentNotifications, markNotificationRead } from "../api/studyMaterials.js";

export default function NotificationsPanel({ user, darkMode }) {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const data = await getStudentNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.notifications.filter((n) => !n.is_read).length);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);
      setNotifications(notifications.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n)));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "lecture":
        return <Video size={18} className="text-purple-600" />;
      case "material":
        return <FileText size={18} className="text-blue-600" />;
      case "assignment":
        return <BookOpen size={18} className="text-amber-600" />;
      case "deadline":
        return <Clock size={18} className="text-red-600" />;
      case "announcement":
        return <AlertCircle size={18} className="text-green-600" />;
      default:
        return <Bell size={18} className="text-slate-600" />;
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
        type="button"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-violet-600 text-xs font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`absolute right-0 top-full z-50 mt-2 w-96 max-h-[500px] overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-br from-white to-purple-50 shadow-2xl dark:from-slate-900 dark:to-purple-950`}
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-1 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  type="button"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="overflow-y-auto max-h-[400px]">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Bell className="mb-3 text-slate-400" size={32} />
                    <p className="text-sm text-slate-600 dark:text-slate-400">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex gap-3 border-b border-slate-100 px-4 py-3 last:border-0 dark:border-slate-800 ${
                        !notification.is_read ? "bg-purple-50/50 dark:bg-purple-900/20" : ""
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                        {getNotificationIcon(notification.notification_type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{notification.title}</p>
                        <p className="mt-1 truncate text-xs text-slate-600 dark:text-slate-400">{notification.message}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">{formatTime(notification.created_at)}</p>
                      </div>
                      {!notification.is_read && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                          type="button"
                          title="Mark as read"
                        >
                          <Check size={16} />
                        </button>
                      )}
                    </motion.div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="border-t border-slate-200 px-4 py-2 dark:border-slate-800">
                  <button
                    onClick={() => {
                      notifications.forEach((n) => !n.is_read && handleMarkAsRead(n.id));
                    }}
                    className="w-full rounded-lg py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
                    type="button"
                  >
                    Mark all as read
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
