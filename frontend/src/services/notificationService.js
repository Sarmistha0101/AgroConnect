
import axiosInstance from '../api/axiosInstance';

// Get all notifications for the logged-in user
export const getMyNotifications = async () => {
    const response = await axiosInstance.get('/Notifications');
    return response.data;
};

// Get unread notification count
export const getUnreadNotificationCount = async () => {
    const response = await axiosInstance.get('/Notifications/unread-count');
    return response.data;
};

// Mark one notification as read
export const markNotificationAsRead = async (notificationId) => {
    const response = await axiosInstance.put(
        `/Notifications/${notificationId}/read`
    );

    return response.data;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
    const response = await axiosInstance.put(
        '/Notifications/mark-all-read'
    );

    return response.data;
};
