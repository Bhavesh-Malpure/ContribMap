import { Router } from 'express';
import { getProfile, putProfile } from '../controllers/profileController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { validateProfile } from '../validators/profileValidator.js';

const router = Router();

router.use(authenticate);
router.get('/', getProfile);
router.put('/', validateRequest(validateProfile), putProfile);

export default router;
