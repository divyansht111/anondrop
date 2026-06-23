import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient is required'],
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      maxlength: [500, 'Message cannot exceed 500 characters'],
      trim: true,
    },
    mood: {
      type: String,
      enum: ['default', 'curious', 'funny', 'serious'],
      default: 'default',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    isReported: {
      type: Boolean,
      default: false,
    },
    reportReason: {
      type: String,
      default: '',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    publicReply: {
      type: String,
      maxlength: [500, 'Reply cannot exceed 500 characters'],
      default: '',
    },
    reactionEmoji: {
      type: String,
      maxlength: [10, 'Invalid emoji'],
      default: '',
    },
    senderIpHash: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.senderIpHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

messageSchema.index({ recipient: 1, isDeleted: 1, createdAt: -1 });
messageSchema.index({ isReported: 1, createdAt: -1 });
messageSchema.index({ recipient: 1, isPinned: 1 });

messageSchema.virtual('moodEmoji').get(function () {
  const emojis = {
    default: '💬',
    curious: '🤔',
    funny: '😂',
    serious: '😐',
  };
  return emojis[this.mood] || '💬';
});

messageSchema.set('toJSON', { virtuals: true });
messageSchema.set('toObject', { virtuals: true });

messageSchema.statics.getInbox = async function (userId, cursor, limit = 20) {
  const query = {
    recipient: userId,
    isDeleted: false,
  };

  if (cursor) {
    query._id = { $lt: new mongoose.Types.ObjectId(cursor) };
  }

  const messages = await this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit + 1)
    .lean();

  const hasMore = messages.length > limit;
  if (hasMore) {
    messages.pop();
  }

  const nextCursor = hasMore ? messages[messages.length - 1]._id : null;

  return {
    messages,
    nextCursor,
    hasMore,
  };
};

const Message = mongoose.model('Message', messageSchema);

export default Message;
