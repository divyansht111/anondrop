import { Router } from 'express';
import multer from 'multer';
import * as usersController from '../../controllers/users.controller.js';
import { protect, isVerified } from '../../middleware/auth.middleware.js';
import validate from '../../middleware/validate.middleware.js';
import { updateProfileSchema } from '../../validators/index.js';

const router = Router();

// Configure multer for avatar uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Public routes
router.get('/:username/profile', usersController.getPublicProfile);

// Protected routes
router.get('/me', protect, usersController.getMe);
router.patch('/me', protect, validate(updateProfileSchema), usersController.updateMe);
router.delete('/me', protect, usersController.deleteMe);
router.patch('/me/avatar', protect, upload.single('avatar'), usersController.updateAvatar);
router.get('/me/analytics', protect, isVerified, usersController.getAnalytics);
router.post('/me/push-subscription', protect, usersController.subscribePush);
router.delete('/me/push-subscription', protect, usersController.unsubscribePush);

export default router;