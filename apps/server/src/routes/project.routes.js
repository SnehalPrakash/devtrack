import { Router } from 'express';
import * as issueController from '../controllers/issue.controller.js';
import * as projectController from '../controllers/project.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validateObjectIdParams, validateRequest } from '../middleware/validate.js';
import { validateCreateIssue, validateIssueFilters } from '../validators/issue.validator.js';
import {
  validateAddMember,
  validateCreateProject,
  validateUpdateProject,
} from '../validators/project.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', projectController.listProjects);
router.post('/', validateRequest(validateCreateProject), projectController.createProject);

router.get('/:projectId', validateObjectIdParams('projectId'), projectController.getProject);
router.patch(
  '/:projectId',
  validateObjectIdParams('projectId'),
  validateRequest(validateUpdateProject),
  projectController.updateProject
);
router.delete('/:projectId', validateObjectIdParams('projectId'), projectController.deleteProject);

router.post(
  '/:projectId/members',
  validateObjectIdParams('projectId'),
  validateRequest(validateAddMember),
  projectController.addMember
);
router.delete(
  '/:projectId/members/:userId',
  validateObjectIdParams('projectId', 'userId'),
  projectController.removeMember
);

router.get(
  '/:projectId/issues',
  validateObjectIdParams('projectId'),
  validateRequest(validateIssueFilters, 'query'),
  issueController.listProjectIssues
);
router.post(
  '/:projectId/issues',
  validateObjectIdParams('projectId'),
  validateRequest(validateCreateIssue),
  issueController.createIssue
);

export default router;
