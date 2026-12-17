import { Router } from 'express';
import * as commentController from '../controllers/comment.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateObjectIdParams } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);
router.delete('/:commentId', validateObjectIdParams('commentId'), commentController.deleteComment);

export default router;
