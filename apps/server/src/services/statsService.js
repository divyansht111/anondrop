import { Message, LinkStat } from '../models/index.js';

export const getUserStats = async (userId) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Get message counts
  const [todayCount, weekCount, monthCount, totalCount] = await Promise.all([
    Message.countDocuments({
      recipient: userId,
      isDeleted: false,
      createdAt: { $gte: today },
    }),
    Message.countDocuments({
      recipient: userId,
      isDeleted: false,
      createdAt: { $gte: sevenDaysAgo },
    }),
    Message.countDocuments({
      recipient: userId,
      isDeleted: false,
      createdAt: { $gte: thirtyDaysAgo },
    }),
    Message.countDocuments({
      recipient: userId,
      isDeleted: false,
    }),
  ]);

  // Get mood breakdown
  const moodBreakdown = await Message.aggregate([
    {
      $match: {
        recipient: userId,
        isDeleted: false,
      },
    },
    {
      $group: {
        _id: '$mood',
        count: { $sum: 1 },
      },
    },
  ]);

  // Get link stats
  const linkStats = await LinkStat.getTotalStats(userId);

  // Get activity heatmap (last 90 days)
  const ninetyDaysAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
  const activityData = await Message.aggregate([
    {
      $match: {
        recipient: userId,
        isDeleted: false,
        createdAt: { $gte: ninetyDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return {
    messages: {
      today: todayCount,
      week: weekCount,
      month: monthCount,
      total: totalCount,
    },
    moods: moodBreakdown.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {}),
    links: linkStats,
    activity: activityData.map((item) => ({
      date: item._id,
      count: item.count,
    })),
  };
};
