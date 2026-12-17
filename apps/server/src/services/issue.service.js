import { Comment } from '../models/Comment.js';
import { Issue } from '../models/Issue.js';
import { Project } from '../models/Project.js';
import { ApiError } from '../utils/ApiError.js';
import { assertProjectMember, isProjectMember, isProjectOwner } from './project.service.js';

const USER_PUBLIC_FIELDS = 'name email';
const PROJECT_SUMMARY_FIELDS = 'name key owner';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function populateIssueQuery(query) {
  return query
    .populate('project', PROJECT_SUMMARY_FIELDS)
    .populate('reporter', USER_PUBLIC_FIELDS)
    .populate('assignee', USER_PUBLIC_FIELDS);
}

function assertAssigneeIsProjectMember(project, assigneeId) {
  if (assigneeId === undefined || assigneeId === null) return;
  if (!isProjectMember(project, assigneeId)) {
    throw ApiError.badRequest(
      'Assignee must be a member of the project',
      [{ field: 'assigneeId', message: 'Assignee must be a member of the project' }],
      'VALIDATION_ERROR'
    );
  }
}

export async function listProjectIssues(projectId, userId, filters) {
  await assertProjectMember(projectId, userId);

  const query = { project: projectId };
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  if (filters.assignee === 'unassigned') {
    query.assignee = null;
  } else if (filters.assignee) {
    query.assignee = filters.assignee;
  }
  if (filters.search) {
    const pattern = new RegExp(escapeRegex(filters.search), 'i');
    query.$or = [{ title: pattern }, { description: pattern }];
  }

  const issues = await populateIssueQuery(Issue.find(query)).sort({ createdAt: -1 });
  return { issues };
}

export async function createIssue(projectId, userId, payload) {
  const project = await assertProjectMember(projectId, userId);
  assertAssigneeIsProjectMember(project, payload.assigneeId);

  const updatedProject = await Project.findByIdAndUpdate(
    project._id,
    { $inc: { issueSeq: 1 } },
    { new: true }
  ).select('+issueSeq');

  const created = await Issue.create({
    project: project._id,
    issueNumber: updatedProject.issueSeq,
    title: payload.title,
    description: payload.description ?? '',
    status: payload.status ?? 'todo',
    priority: payload.priority ?? 'medium',
    reporter: userId,
    assignee: payload.assigneeId ?? null,
  });

  const issue = await populateIssueQuery(Issue.findById(created._id));
  return { issue };
}

export async function getIssueForMember(issueId, userId) {
  const issue = await populateIssueQuery(Issue.findById(issueId));
  if (!issue) {
    throw ApiError.notFound('Issue not found');
  }

  await assertProjectMember(issue.project._id || issue.project, userId);
  return { issue };
}

export async function updateIssue(issueId, userId, updates) {
  const issue = await Issue.findById(issueId);
  if (!issue) {
    throw ApiError.notFound('Issue not found');
  }

  const project = await assertProjectMember(issue.project, userId);

  if (updates.assigneeId !== undefined) {
    assertAssigneeIsProjectMember(project, updates.assigneeId);
    issue.assignee = updates.assigneeId;
  }
  if (updates.title !== undefined) issue.title = updates.title;
  if (updates.description !== undefined) issue.description = updates.description;
  if (updates.status !== undefined) issue.status = updates.status;
  if (updates.priority !== undefined) issue.priority = updates.priority;

  await issue.save();
  const populated = await populateIssueQuery(Issue.findById(issue._id));
  return { issue: populated };
}

export async function deleteIssue(issueId, userId) {
  const issue = await Issue.findById(issueId);
  if (!issue) {
    throw ApiError.notFound('Issue not found');
  }

  const project = await assertProjectMember(issue.project, userId);
  const canDelete = isProjectOwner(project, userId) || String(issue.reporter) === String(userId);
  if (!canDelete) {
    throw ApiError.forbidden('Only the issue reporter or project owner can delete this issue');
  }

  await Comment.deleteMany({ issue: issue._id });
  await Issue.deleteOne({ _id: issue._id });

  return { deletedIssueId: String(issue._id) };
}
