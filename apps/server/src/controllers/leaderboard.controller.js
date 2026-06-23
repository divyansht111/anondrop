import { User } from '../models/index.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getLeaderboard = asyncHandler(async (req, res) => {
  const { limit = 20 } = req.query;

  const users = await User.find({
    optInLeaderboard: true,
    isVerified: true,
    isActive: true,
  })
    .select('username displayName avatar messageCount')
    .sort({ messageCount: -1 })
    .limit(parseInt(limit))
    .lean();

  const leaderboard = users.map((user, index) => ({
    ...user,
    rank: index + 1,
  }));

  res.json(new ApiResponse(200, { leaderboard }));
});