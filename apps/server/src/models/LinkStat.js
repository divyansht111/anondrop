import mongoose from 'mongoose';

const linkStatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    sends: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

linkStatSchema.index({ userId: 1, date: 1 }, { unique: true });

linkStatSchema.statics.incrementView = async function (userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return this.findOneAndUpdate(
    { userId, date: today },
    { $inc: { views: 1 } },
    { upsert: true, new: true }
  );
};

linkStatSchema.statics.incrementSend = async function (userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return this.findOneAndUpdate(
    { userId, date: today },
    { $inc: { sends: 1 } },
    { upsert: true, new: true }
  );
};

linkStatSchema.statics.getStats = async function (userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  startDate.setHours(0, 0, 0, 0);

  return this.find({
    userId,
    date: { $gte: startDate },
  })
    .sort({ date: 1 })
    .lean();
};

linkStatSchema.statics.getTotalStats = async function (userId) {
  const result = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalViews: { $sum: '$views' },
        totalSends: { $sum: '$sends' },
      },
    },
  ]);

  return result[0] || { totalViews: 0, totalSends: 0 };
};

const LinkStat = mongoose.model('LinkStat', linkStatSchema);

export default LinkStat;
