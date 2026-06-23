import { LinkStat, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const trackView = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const user = await User.findByUsername(username);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await LinkStat.incrementView(user._id);

  res.json(new ApiResponse(200, null, 'View tracked'));
});

export const getMyStats = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;

  const [dailyStats, totalStats] = await Promise.all([
    LinkStat.getStats(req.user._id, parseInt(days)),
    LinkStat.getTotalStats(req.user._id),
  ]);

  res.json(new ApiResponse(200, {
    daily: dailyStats,
    total: totalStats,
  }));
});