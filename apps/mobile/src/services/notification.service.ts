import api, { ApiResponse, PaginatedResponse } from './api';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  relatedId?: string | null;
  relatedType?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  id: string;
  userId: string;
  enabled: boolean;
  // User settings
  borrowingApproval?: boolean | null;
  returnReminder?: boolean | null;
  newItems?: boolean | null;
  // Admin settings
  newBorrowingRequest?: boolean | null;
  overdueReminder?: boolean | null;
  lowStock?: boolean | null;
  returnNotification?: boolean | null;
  // Both
  systemUpdates: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationsResponse extends PaginatedResponse<Notification> {
  unreadCount: number;
}

class NotificationService {
  // Get all notifications
  async getNotifications(params?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }): Promise<NotificationsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.unreadOnly) queryParams.append('unreadOnly', 'true');

    const response = await api.get<NotificationsResponse>(
      `/notifications?${queryParams.toString()}`
    );
    return response.data;
  }

  // Get single notification
  async getNotification(id: string): Promise<Notification> {
    const response = await api.get<ApiResponse<Notification>>(`/notifications/${id}`);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch notification');
  }

  // Mark notification as read
  async markAsRead(id: string): Promise<Notification> {
    const response = await api.put<ApiResponse<Notification>>(`/notifications/${id}/read`);
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to mark as read');
  }

  // Mark all notifications as read
  async markAllAsRead(): Promise<void> {
    const response = await api.put<ApiResponse>('/notifications/read-all');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to mark all as read');
    }
  }

  // Delete notification
  async deleteNotification(id: string): Promise<void> {
    const response = await api.delete<ApiResponse>(`/notifications/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete notification');
    }
  }

  // Delete all notifications
  async deleteAllNotifications(): Promise<void> {
    const response = await api.delete<ApiResponse>('/notifications');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to delete all notifications');
    }
  }

  // Get unread count
  async getUnreadCount(): Promise<number> {
    const response = await api.get<ApiResponse<{ count: number }>>('/notifications/unread-count');
    if (response.data.success && response.data.data) {
      return response.data.data.count;
    }
    return 0;
  }

  // Get notification settings
  async getSettings(): Promise<NotificationSettings> {
    const response = await api.get<ApiResponse<NotificationSettings>>('/notifications/settings');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch settings');
  }

  // Update notification settings
  async updateSettings(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    const response = await api.put<ApiResponse<NotificationSettings>>(
      '/notifications/settings',
      settings
    );
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to update settings');
  }
}

export default new NotificationService();
