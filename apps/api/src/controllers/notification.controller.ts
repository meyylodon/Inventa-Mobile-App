import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { AppError } from '../middleware/error.middleware';
import asyncHandler from 'express-async-handler';

// @desc    Get all notifications for current user
// @route   GET /api/notifications
// @access  Private
export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page = '1', limit = '50', unreadOnly = 'false' } = req.query;
  const userId = req.user!.userId;

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const where: any = { userId };
  
  if (unreadOnly === 'true') {
    where.read = false;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  res.json({
    success: true,
    data: notifications,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
    unreadCount,
  });
});

// @desc    Get single notification
// @route   GET /api/notifications/:id
// @access  Private
export const getNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.userId;

  const notification = await prisma.notification.findFirst({
    where: { id, userId },
  });

  if (!notification) {
    throw new AppError('Notifikasi tidak ditemukan', 404);
  }

  res.json({
    success: true,
    data: notification,
  });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.userId;

  // Debug logging
  console.log('Mark as read - NotificationID:', id, 'UserID:', userId);

  // Check if notification exists first
  const notification = await prisma.notification.findUnique({
    where: { id },
  });

  if (!notification) {
    console.log('Notification not found with ID:', id);
    throw new AppError('Notifikasi tidak ditemukan', 404);
  }

  // Check ownership
  if (notification.userId !== userId) {
    console.log('Ownership mismatch - Notification userId:', notification.userId, 'Request userId:', userId);
    throw new AppError('Anda tidak memiliki akses ke notifikasi ini', 403);
  }

  const updatedNotification = await prisma.notification.update({
    where: { id },
    data: { read: true },
  });

  res.json({
    success: true,
    message: 'Notifikasi ditandai sudah dibaca',
    data: updatedNotification,
  });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
export const markAllAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;

  await prisma.notification.updateMany({
    where: { userId, read: false },
    data: { read: true },
  });

  res.json({
    success: true,
    message: 'Semua notifikasi ditandai sudah dibaca',
  });
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.userId;

  const notification = await prisma.notification.findFirst({
    where: { id, userId },
  });

  if (!notification) {
    throw new AppError('Notifikasi tidak ditemukan', 404);
  }

  await prisma.notification.delete({
    where: { id },
  });

  res.json({
    success: true,
    message: 'Notifikasi berhasil dihapus',
  });
});

// @desc    Delete all notifications
// @route   DELETE /api/notifications
// @access  Private
export const deleteAllNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;

  await prisma.notification.deleteMany({
    where: { userId },
  });

  res.json({
    success: true,
    message: 'Semua notifikasi berhasil dihapus',
  });
});

// @desc    Get notification settings
// @route   GET /api/notifications/settings
// @access  Private
export const getNotificationSettings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;

  let settings = await prisma.notificationSettings.findUnique({
    where: { userId },
  });

  // Create default settings if not exists
  if (!settings) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const isAdmin = user?.role === 'ADMIN';

    settings = await prisma.notificationSettings.create({
      data: {
        userId,
        enabled: true,
        // User settings
        borrowingApproval: !isAdmin ? true : null,
        returnReminder: !isAdmin ? true : null,
        newItems: !isAdmin ? true : null,
        // Admin settings
        newBorrowingRequest: isAdmin ? true : null,
        overdueReminder: isAdmin ? true : null,
        lowStock: isAdmin ? true : null,
        returnNotification: isAdmin ? true : null,
        // Both
        systemUpdates: false,
      },
    });
  }

  res.json({
    success: true,
    data: settings,
  });
});

// @desc    Update notification settings
// @route   PUT /api/notifications/settings
// @access  Private
export const updateNotificationSettings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;
  const {
    enabled,
    borrowingApproval,
    returnReminder,
    newItems,
    newBorrowingRequest,
    overdueReminder,
    lowStock,
    returnNotification,
    systemUpdates,
  } = req.body;

  let settings = await prisma.notificationSettings.findUnique({
    where: { userId },
  });

  if (!settings) {
    // Create if not exists
    settings = await prisma.notificationSettings.create({
      data: {
        userId,
        enabled: enabled ?? true,
        borrowingApproval,
        returnReminder,
        newItems,
        newBorrowingRequest,
        overdueReminder,
        lowStock,
        returnNotification,
        systemUpdates,
      },
    });
  } else {
    // Update existing
    settings = await prisma.notificationSettings.update({
      where: { userId },
      data: {
        ...(enabled !== undefined && { enabled }),
        ...(borrowingApproval !== undefined && { borrowingApproval }),
        ...(returnReminder !== undefined && { returnReminder }),
        ...(newItems !== undefined && { newItems }),
        ...(newBorrowingRequest !== undefined && { newBorrowingRequest }),
        ...(overdueReminder !== undefined && { overdueReminder }),
        ...(lowStock !== undefined && { lowStock }),
        ...(returnNotification !== undefined && { returnNotification }),
        ...(systemUpdates !== undefined && { systemUpdates }),
      },
    });
  }

  res.json({
    success: true,
    message: 'Pengaturan notifikasi berhasil diperbarui',
    data: settings,
  });
});

// @desc    Get unread count
// @route   GET /api/notifications/unread-count
// @access  Private
export const getUnreadCount = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;

  const count = await prisma.notification.count({
    where: { userId, read: false },
  });

  res.json({
    success: true,
    data: { count },
  });
});

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Create notification for user
 * Called from other controllers (borrowing, item, etc)
 */
export const createNotification = async (data: {
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  relatedId?: string;
  relatedType?: string;
  notificationType?: string; // For filtering based on settings
}) => {
  try {
    // Check if user has notifications enabled
    const settings = await prisma.notificationSettings.findUnique({
      where: { userId: data.userId },
    });

    if (settings && !settings.enabled) {
      return null; // Skip if notifications disabled
    }

    // Check specific notification type settings
    if (settings && data.notificationType) {
      const settingKey = data.notificationType as keyof typeof settings;
      if (settings[settingKey] === false) {
        return null; // Skip if this specific type is disabled
      }
    }

    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type,
        relatedId: data.relatedId,
        relatedType: data.relatedType,
      },
    });

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
};

/**
 * Create notification for all admins
 */
export const createAdminNotification = async (data: {
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  relatedId?: string;
  relatedType?: string;
  notificationType?: string; // For filtering based on settings
}) => {
  try {
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN' },
    });

    const notifications = await Promise.all(
      admins.map((admin) =>
        createNotification({
          userId: admin.id,
          title: data.title,
          message: data.message,
          type: data.type,
          relatedId: data.relatedId,
          relatedType: data.relatedType,
          notificationType: data.notificationType,
        })
      )
    );

    return notifications;
  } catch (error) {
    console.error('Failed to create admin notifications:', error);
    return null;
  }
};
