import { User, Message } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;

  const query = {};

  if (search) {
    query.$or = [
      { username: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-refreshTokens')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    User.countDocuments(query),
  ]);

  res.json(new ApiResponse(200, {
    users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  }));
});

export const banUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { banned } = req.body;

  if (id === req.user._id.toString()) {
    throw ApiError.badRequest('You cannot ban yourself');
  }

  const user = await User.findById(id);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  if (user.role === 'admin') {
    throw ApiError.badRequest('You cannot ban an admin');
  }

  if (user.isActive === !banned) {
    return res.json(new ApiResponse(200, { user }, `User is already ${banned ? 'banned' : 'unbanned'}`));
  }

  user.isActive = !banned;
  await user.save();

  res.json(new ApiResponse(200, { user }, banned ? 'User banned' : 'User unbanned'));
});

export const getReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;

  const query = { isReported: true };

  if (status === 'pending') {
    query.isDeleted = false;
  } else if (status === 'resolved') {
    query.isDeleted = true;
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [reports, total] = await Promise.all([
    Message.find(query)
      .populate('recipient', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Message.countDocuments(query),
  ]);

  res.json(new ApiResponse(200, {
    reports,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  }));
});

export const resolveReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;

  const message = await Message.findById(id);

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  if (action === 'delete') {
    message.isDeleted = true;
    await message.save();

    await User.findByIdAndUpdate(message.recipient, {
      $pull: { pinnedMessages: message._id },
    });

    res.json(new ApiResponse(200, null, 'Message deleted'));
  } else if (action === 'dismiss') {
    message.isReported = false;
    message.reportReason = '';
    await message.save();

    res.json(new ApiResponse(200, null, 'Report dismissed'));
  } else {
    throw ApiError.badRequest('Invalid action');
  }
});

export const getStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    verifiedUsers,
    newUsersToday,
    newUsersWeek,
    totalMessages,
    messagesWeek,
    pendingReports,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isVerified: true }),
    User.countDocuments({ createdAt: { $gte: today } }),
    User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Message.countDocuments({ isDeleted: false }),
    Message.countDocuments({ isDeleted: false, createdAt: { $gte: sevenDaysAgo } }),
    Message.countDocuments({ isReported: true, isDeleted: false }),
  ]);

  res.json(new ApiResponse(200, {
    users: {
      total: totalUsers,
      verified: verifiedUsers,
      newToday: newUsersToday,
      newThisWeek: newUsersWeek,
    },
    messages: {
      total: totalMessages,
      thisWeek: messagesWeek,
    },
    reports: {
      pending: pendingReports,
    },
  }));
});