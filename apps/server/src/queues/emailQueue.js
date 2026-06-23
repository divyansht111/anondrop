import Bull from 'bull';
import { sendEmail } from '../config/mail.js';

const emailQueue = new Bull('email-processing', process.env.REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 3000,
    },
    removeOnComplete: 50,
    removeOnFail: 20,
  },
});

emailQueue.process('send-email', async (job) => {
  const { to, subject, html, text } = job.data;

  try {
    await sendEmail({ to, subject, html, text });
    return { success: true, to };
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
});

emailQueue.on('completed', (job) => {
  console.log('Email job completed:', job.id);
});

emailQueue.on('failed', (job, err) => {
  console.error('Email job failed:', job.id, err.message);
});

export const queueEmail = async (emailData) => {
  return emailQueue.add('send-email', emailData);
};

export default emailQueue;
