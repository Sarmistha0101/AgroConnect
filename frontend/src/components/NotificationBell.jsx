
import {
    useCallback,
    useEffect,
    useRef,
    useState
} from 'react';

import {
    HubConnectionBuilder,
    LogLevel
} from '@microsoft/signalr';

import { API_ORIGIN } from '../api/apiConfig';

import {
    getMyNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead
} from '../services/notificationService';

import './NotificationBell.css';

function NotificationBell() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [connectionStatus, setConnectionStatus] = useState('Connecting');

    const dropdownRef = useRef(null);
    const connectionRef = useRef(null);

    // Fetch notification history and unread count.
    const fetchNotifications = useCallback(async () => {
        try {
            const [notificationData, unreadData] = await Promise.all([
                getMyNotifications(),
                getUnreadNotificationCount()
            ]);

            setNotifications(
                Array.isArray(notificationData) ? notificationData : []
            );

            setUnreadCount(Number(unreadData) || 0);
            setError('');
        } catch (err) {
            console.error('Notification fetch error:', err);

            if (err.response?.status === 401) {
                setError('Session expired. Please log in again.');
            } else {
                setError('Unable to load notifications.');
            }
        }
    }, []);

    // Establish SignalR connection.
    useEffect(() => {
        const token = localStorage.getItem('accessToken');

        if (!token) {
            setConnectionStatus('Disconnected');
            return;
        }

        let isActive = true;

        const connection = new HubConnectionBuilder()
            .withUrl(`${API_ORIGIN}/hubs/notifications`, {
                accessTokenFactory: () =>
                    localStorage.getItem('accessToken') || ''
            })
            .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
            .configureLogging(LogLevel.Information)
            .build();

        connectionRef.current = connection;

        // Receive a new notification immediately.
        connection.on('ReceiveNotification', async (notification) => {
            if (!isActive) return;

            console.log('Real-time notification received:', notification);

            setNotifications((previous) => {
                const alreadyExists = previous.some(
                    (item) => item.id === notification.id
                );

                if (alreadyExists) {
                    return previous;
                }

                return [notification, ...previous];
            });

            try {
                const count = await getUnreadNotificationCount();

                if (isActive) {
                    setUnreadCount(Number(count) || 0);
                }
            } catch (err) {
                console.error('Unread count refresh failed:', err);
            }

            if (isActive) {
                setError('');
            }
        });

        // Synchronize individual read status across tabs.
        connection.on('NotificationMarkedAsRead', async (notificationId) => {
            if (!isActive) return;

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            try {
                const count = await getUnreadNotificationCount();

                if (isActive) {
                    setUnreadCount(Number(count) || 0);
                }
            } catch (err) {
                console.error('Unread count refresh failed:', err);
            }
        });

        // Synchronize mark-all-as-read across tabs.
        connection.on('AllNotificationsMarkedAsRead', () => {
            if (!isActive) return;

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);
        });

        // Connection is reconnecting.
        connection.onreconnecting(() => {
            if (isActive) {
                setConnectionStatus('Reconnecting');
            }
        });

        // Connection successfully reconnected.
        connection.onreconnected(async () => {
            if (!isActive) return;

            setConnectionStatus('Connected');

            await fetchNotifications();
        });

        // Connection closed.
        connection.onclose(() => {
            if (isActive) {
                setConnectionStatus('Disconnected');
            }
        });

        // Start SignalR connection.
        const startConnection = async () => {
            try {
                await connection.start();

                if (isActive) {
                    setConnectionStatus('Connected');

                    console.log('SignalR connected successfully.');

                    await fetchNotifications();
                }
            } catch (err) {
                console.error('SignalR connection error:', err);

                if (isActive) {
                    setConnectionStatus('Disconnected');
                }
            }
        };

        startConnection();

        // Clean up SignalR connection and event listeners.
        return () => {
            isActive = false;

            connection.off('ReceiveNotification');
            connection.off('NotificationMarkedAsRead');
            connection.off('AllNotificationsMarkedAsRead');

            if (connectionRef.current === connection) {
                connectionRef.current = null;
            }

            connection.stop().catch((err) => {
                console.error('SignalR disconnect error:', err);
            });
        };

    }, [fetchNotifications]);

    // Close dropdown when clicking outside.
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);

        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, []);

    // Open or close notification dropdown.
    const handleBellClick = async () => {
        const nextOpenState = !isOpen;

        setIsOpen(nextOpenState);

        if (nextOpenState) {
            setLoading(true);
            await fetchNotifications();
            setLoading(false);
        }
    };

    // Mark individual notification as read.
    const handleMarkAsRead = async (notificationId) => {
        try {
            await markNotificationAsRead(notificationId);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification.id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            const count = await getUnreadNotificationCount();

            setUnreadCount(Number(count) || 0);
            setError('');

        } catch (err) {
            console.error('Mark notification as read error:', err);
            setError('Unable to mark notification as read.');
        }
    };

    // Mark all notifications as read.
    const handleMarkAllAsRead = async () => {
        try {
            await markAllNotificationsAsRead();

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);
            setError('');

        } catch (err) {
            console.error('Mark all notifications as read error:', err);
            setError('Unable to update notifications.');
        }
    };

    return (
        <div className="notification-container" ref={dropdownRef}>

            {/* Notification bell */}
            <button
                type="button"
                className="notification-bell"
                onClick={handleBellClick}
                aria-label="Notifications"
                aria-expanded={isOpen}
            >
                <span className="bell-icon">🔔</span>

                {unreadCount > 0 && (
                    <span className="notification-badge">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Notification dropdown */}
            {isOpen && (
                <div className="notification-dropdown">

                    {/* Header */}
                    <div className="notification-header">
                        <div>
                            <h3>Notifications</h3>
                            <span>{unreadCount} unread</span>
                        </div>

                        {unreadCount > 0 && (
                            <button
                                type="button"
                                className="mark-all-button"
                                onClick={handleMarkAllAsRead}
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>

                    {/* SignalR connection status */}
                    <div className="notification-connection-status">
                        <span
                            className={`connection-indicator ${
                                connectionStatus.toLowerCase()
                            }`}
                        />

                        Real-time: {connectionStatus}
                    </div>

                    {/* Error message */}
                    {error && (
                        <p className="notification-error">
                            {error}
                        </p>
                    )}

                    {/* Notification content */}
                    {loading ? (
                        <div className="notification-empty">
                            Loading notifications...
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="notification-empty">
                            <span>🔕</span>
                            <p>No notifications yet</p>
                        </div>
                    ) : (
                        <div className="notification-list">

                            {notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`notification-item ${
                                        notification.isRead
                                            ? 'read'
                                            : 'unread'
                                    }`}
                                >

                                    <div className="notification-item-content">

                                        <div className="notification-title-row">
                                            <h4>{notification.title}</h4>

                                            {!notification.isRead && (
                                                <span className="unread-dot" />
                                            )}
                                        </div>

                                        <p>{notification.message}</p>

                                        <span className="notification-date">
                                            {new Date(
                                                notification.createdAt
                                            ).toLocaleString()}
                                        </span>

                                    </div>

                                    {!notification.isRead && (
                                        <button
                                            type="button"
                                            className="mark-read-button"
                                            onClick={() =>
                                                handleMarkAsRead(
                                                    notification.id
                                                )
                                            }
                                        >
                                            Mark read
                                        </button>
                                    )}

                                </div>
                            ))}

                        </div>
                    )}

                    {/* Footer */}
                    <div className="notification-footer">
                        <span>AgroConnect Notifications</span>
                    </div>

                </div>
            )}

        </div>
    );
}

export default NotificationBell;
