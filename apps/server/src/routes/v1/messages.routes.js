import { Router } from 'express';
import * as messagesController from '../../controllers/messages.controller.js';
import { protect, isVerified } from '../../middleware/auth.middleware.js';
import validate from '../../middleware/validate.middleware.js';
import { messageLimiter } from '../../middleware/rateLimit.middleware.js';
import { sendMessageSchema, replyMessageSchema, reactMessageSchema, reportMessageSchema } from '../../validators/index.js';

const router = Router();

// Public route - send anonymous message
router.post('/:username', messageLimiter, validate(sendMessageSchema), messagesController.sendMessage);

// Protected routes - inbox management
router.get('/', protect, isVerified, messagesController.getInbox);
router.patch('/:id/read', protect, messagesController.markAsRead);
router.patch('/:id/reply', protect, validate(replyMessageSchema), messagesController.replyToMessage);
router.patch('/:id/react', protect, validate(reactMessageSchema), messagesController.reactToMessage);
router.patch('/:id/pin', protect, messagesController.pinMessage);
router.delete('/:id', protect, messagesController.deleteMessage);
router.post('/:id/report', protect, validate(reportMessageSchema), messagesController.reportMessage);

export default router;