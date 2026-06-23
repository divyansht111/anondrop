import { Router } from 'express';
import * as notificationsController from '../../controllers/notifications.controller.js';
import { protect } from '../../middleware/auth.middleware.js';

const router = Router();

router.get('/', protect, notificationsController.getNotifications);
router.patch('/:id/read', protect, notificationsController.markAsRead);
router.patch('/read-all', protect, notificationsController.markAllAsRead);

export default router;