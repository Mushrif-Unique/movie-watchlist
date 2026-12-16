import { Router } from 'express';
import { statisticsController } from '../controllers/statisticsController.js';

const router = Router();

router.get('/', statisticsController.get);

export default router;
