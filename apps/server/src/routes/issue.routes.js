import { Router } from 'express';
import * as commentController from '../controllers/comment.controller.js';
import * as issueController from '../controllers/issue.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateObjectIdParams, validateRequest } from '../middleware/validate.js';
import { validateCreateComment } from '../validators/comment.validator.js';
import { validateUpdateIssue } from '../validators/issue.validator.js';

const router = Router();

router.use(authenticate);

router.get('/:issueId', validateObjectIdParams('issueId'), issueController.getIssue);
router.patch(
  '/:issueId',
  validateObjectIdParams('issueId'),
  validateRequest(validateUpdateIssue),
  issueController.updateIssue
);
router.delete('/:issueId', validateObjectIdParams('issueId'), issueController.deleteIssue);

router.get(
  '/:issueId/comments',
  validateObjectIdParams('issueId'),
  commentController.listIssueComments
);
router.post(
  '/:issueId/comments',
  validateObjectIdParams('issueId'),
  validateRequest(validateCreateComment),
  commentController.createComment
);

export default router;
