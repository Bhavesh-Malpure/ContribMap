import { Router } from 'express';
import { login, register } from '../controllers/authController.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { validateLogin, validateRegister } from '../validators/authValidator.js';

const router = Router();

router.post('/register', authLimiter, validateRequest(validateRegister), register);
router.post('/login', authLimiter, validateRequest(validateLogin), login);

export default router;
