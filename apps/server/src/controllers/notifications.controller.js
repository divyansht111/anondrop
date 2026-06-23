import { Notification } from '../models/index.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const { cursor, limit = 20 } = req.query;

  const query = { userId: req.user._id };

  if (cursor) {
    query._id = { $lt: cursor };
  }

  const notifications = await Notification.find(query)
    .sort({ createdAt: -1 })
    .limit(parseInt(limit) + 1)
    .lean();

  const hasMore = notifications.length > parseInt(limit);
  if (hasMore) {
    notifications.pop();
  }

  const unreadCount = await Notification.getUnreadCount(req.user._id);

  res.json(new ApiResponse(200, {
    notifications,
    unreadCount,
    nextCursor: hasMore ? notifications[notifications.length - 1]._id : null,
    hasMore,
  }));
});

export const markAsRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { isRead: true }
  );

  res.json(new ApiResponse(200, null, 'Notification marked as read'));
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.markAllAsRead(req.user._id);

  res.json(new ApiResponse(200, null, 'All notifications marked as read'));
});