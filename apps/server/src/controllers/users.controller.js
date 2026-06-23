import { User, Message, LinkStat, Notification } from '../models/index.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import { getUserStats } from '../services/statsService.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'pinnedMessages',
    match: { isDeleted: false },
  });
  res.json(new ApiResponse(200, { user }));
});

export const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = ['displayName', 'bio', 'customPrompt', 'isActive', 'optInLeaderboard', 'notifPrefs'];
  const updates = {};

  for (const field of allowedFields) {
    if (req.validatedBody[field] !== undefined) {
      updates[field] = req.validatedBody[field];
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json(new ApiResponse(200, { user }, 'Profile updated'));
});

export const deleteMe = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await Message.deleteMany({ recipient: userId });
  await LinkStat.deleteMany({ userId });
  await Notification.deleteMany({ userId });

  if (req.user.avatar && req.user.avatar.includes('cloudinary')) {
    const publicId = req.user.avatar.split('/').slice(-2).join('/').split('.')[0];
    await deleteFromCloudinary(publicId).catch(() => {});
  }

  await User.findByIdAndDelete(userId);
  res.json(new ApiResponse(200, null, 'Account deleted successfully'));
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const user = await User.findByUsername(username)
    .select('username displayName avatar bio customPrompt isActive optInLeaderboard messageCount')
    .populate({
      path: 'pinnedMessages',
      match: { isDeleted: false },
      select: 'content mood publicReply reactionEmoji createdAt',
    });

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await LinkStat.incrementView(user._id);
  res.json(new ApiResponse(200, { user }));
});

export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest('No image file provided');
  }

  if (req.user.avatar && req.user.avatar.includes('cloudinary')) {
    const publicId = req.user.avatar.split('/').slice(-2).join('/').split('.')[0];
    await deleteFromCloudinary(publicId).catch(() => {});
  }

  const result = await uploadToCloudinary(req.file.path);

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: result.secure_url },
    { new: true }
  );

  res.json(new ApiResponse(200, { user }, 'Avatar updated'));
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const stats = await getUserStats(req.user._id);
  res.json(new ApiResponse(200, { stats }));
});

export const subscribePush = asyncHandler(async (req, res) => {
  const { subscription } = req.body;

  if (!subscription) {
    throw ApiError.badRequest('Subscription object required');
  }

  await User.findByIdAndUpdate(req.user._id, {
    pushSubscription: subscription,
    'notifPrefs.push': true,
  });

  res.json(new ApiResponse(200, null, 'Push notifications enabled'));
});

export const unsubscribePush = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    pushSubscription: null,
    'notifPrefs.push': false,
  });

  res.json(new ApiResponse(200, null, 'Push notifications disabled'));
});