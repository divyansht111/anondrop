import Bull from 'bull';
import { Message, User, Notification } from '../models/index.js';
import { sendNewMessageNotification } from '../services/mailService.js';
import { sendNewMessagePush } from '../services/pushService.js';

const messageQueue = new Bull('message-processing', process.env.REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

messageQueue.process('new-message', async (job) => {
  const { messageId, recipientId } = job.data;

  try {
    const user = await User.findById(recipientId);
    if (!user) {
      throw new Error('User not found');
    }

    await User.findByIdAndUpdate(recipientId, {
      $inc: { messageCount: 1 },
    });

    await Notification.createMessageNotification(recipientId, messageId);
    await sendNewMessageNotification(user);
    await sendNewMessagePush(user);

    return { success: true, messageId };
  } catch (error) {
    console.error('Message processing error:', error);
    throw error;
  }
});

messageQueue.on('completed', (job, result) => {
  console.log('Message job completed:', job.id);
});

messageQueue.on('failed', (job, err) => {
  console.error('Message job failed:', job.id, err.message);
});

export const queueNewMessage = async (messageId, recipientId) => {
  return messageQueue.add('new-message', { messageId, recipientId });
};

export default messageQueue;
