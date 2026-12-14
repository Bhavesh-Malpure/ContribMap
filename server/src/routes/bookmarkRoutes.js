import { Router } from 'express';
import { create, list, remove, update } from '../controllers/bookmarkController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { validateBookmark, validateBookmarkStatus } from '../validators/issueValidator.js';

const router = Router();

router.use(authenticate);
router.get('/', list);
router.post('/', validateRequest(validateBookmark), create);
router.patch('/:id', validateRequest(validateBookmarkStatus), update);
router.delete('/:id', remove);

export default router;
