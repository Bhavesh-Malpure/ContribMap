import { Router } from 'express';
import { getIssue, getIssues } from '../controllers/issueController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { validateIssueQuery } from '../validators/issueValidator.js';

const router = Router();

router.use(authenticate);
router.get('/', validateRequest(validateIssueQuery, 'query'), getIssues);
router.get('/github/:owner/:repo/:number', getIssue);
router.get('/:id', getIssue);

export default router;
