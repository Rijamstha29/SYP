import React, { useState, useEffect, useRef } from "react";
import { notificationAPI } from "../services/api";
import "./NotificationBell.css";

const IconBell = () => (
  <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 01-3.46 0"/>
  </svg>
);

const IconCheckmark = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const IconClose = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

/**
 * NotificationBell Component
 * Displays a notification bell icon with unread count and a dropdown panel
 * for viewing and managing member notifications.
 * 
 * Usage:
 * <NotificationBell memberId={member.id} />
 */
export default function NotificationBell({ memberId }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Load notifications when component mounts or memberId changes
  useEffect(() => {
    if (memberId) {
      loadNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [memberId]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      // Get all unread notifications
      const res = await notificationAPI.getByMember(memberId);
      const allNotifications = res.data?.results || [];
      setNotifications(allNotifications);

      // Count unread
      const unread = allNotifications.filter((n) => !n.is_read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationAPI.markAsRead(notificationId);
      // Reload notifications after marking as read
      loadNotifications();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      // Reload notifications
      loadNotifications();
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "payment_success":
        return "✓";
      case "trainer_booking":
        return "🏋️";
      case "membership_expiry":
        return "📅";
      case "payment_due":
        return "💳";
      case "login":
        return "🔓";
      case "extra_login":
        return "👤";
      case "trainer_update":
        return "🔄";
      case "shift_recommendation":
        return "⏰";
      default:
        return "📌";
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case "payment_success":
        return "#4CAF50"; // Green
      case "payment_due":
        return "#FF6B6B"; // Red
      case "membership_expiry":
        return "#FFA500"; // Orange
      case "trainer_booking":
        return "#E8302A"; // Brand orange
      default:
        return "#6b6b78"; // Gray
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="nb-container" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        className="nb-button"
        onClick={() => setShowDropdown(!showDropdown)}
        title={unreadCount > 0 ? `${unreadCount} unread notification(s)` : "No new notifications"}
      >
        <IconBell />
        {unreadCount > 0 && (
          <span className="nb-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
        )}
      </button>

      {/* Dropdown Panel */}
      {showDropdown && (
        <div className="nb-dropdown">
          <div className="nb-dropdown__header">
            <div className="nb-dropdown__title">
              Notifications
              {unreadCount > 0 && <span className="nb-unread-indicator">{unreadCount}</span>}
            </div>
            {unreadCount > 0 && (
              <button
                className="nb-mark-all-btn"
                onClick={handleMarkAllAsRead}
                title="Mark all as read"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="nb-dropdown__list">
            {loading && (
              <div className="nb-empty">
                <p>Loading notifications...</p>
              </div>
            )}

            {!loading && notifications.length === 0 && (
              <div className="nb-empty">
                <p>No notifications yet</p>
                <p className="nb-empty__sub">Check back later for updates</p>
              </div>
            )}

            {!loading && notifications.length > 0 && (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`nb-notification ${
                    notif.is_read ? "nb-notification--read" : "nb-notification--unread"
                  }`}
                >
                  <div className="nb-notification__icon">
                    {getNotificationIcon(notif.notification_type)}
                  </div>

                  <div className="nb-notification__content">
                    <div className="nb-notification__title">{notif.title}</div>
                    <div className="nb-notification__message">{notif.message}</div>
                    <div className="nb-notification__time">
                      {formatTime(notif.created_at)}
                    </div>
                  </div>

                  {!notif.is_read && (
                    <button
                      className="nb-notification__mark-read"
                      onClick={() => handleMarkAsRead(notif.id)}
                      title="Mark as read"
                    >
                      <IconCheckmark />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="nb-dropdown__footer">
            <a href="/member/notifications" className="nb-view-all">
              View all notifications →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
