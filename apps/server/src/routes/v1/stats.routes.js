import { Router } from 'express';
import * as statsController from '../../controllers/stats.controller.js';

const router = Router();

router.post('/view/:username', statsController.trackView);

export default router;