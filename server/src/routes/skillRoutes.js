import { Router } from 'express';
import { getSkills } from '../controllers/skillController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.get('/', authenticate, getSkills);

export default router;
