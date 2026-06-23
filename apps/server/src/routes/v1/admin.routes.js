import { Router } from 'express';
import * as adminController from '../../controllers/admin.controller.js';
import { protect, restrictTo } from '../../middleware/auth.middleware.js';

const router = Router();

// All admin routes require authentication and admin role
router.use(protect, restrictTo('admin'));

router.get('/users', adminController.getUsers);
router.patch('/users/:id/ban', adminController.banUser);
router.get('/reports', adminController.getReports);
router.patch('/reports/:id/resolve', adminController.resolveReport);
router.get('/stats', adminController.getStats);

export default router;