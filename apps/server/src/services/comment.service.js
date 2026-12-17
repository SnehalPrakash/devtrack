import { Comment } from '../models/Comment.js';
import { Issue } from '../models/Issue.js';
import { ApiError } from '../utils/ApiError.js';
import { assertProjectMember, isProjectOwner } from './project.service.js';

const USER_PUBLIC_FIELDS = 'name email';

export async function listIssueComments(issueId, userId) {
  const issue = await Issue.findById(issueId);
  if (!issue) {
    throw ApiError.notFound('Issue not found');
  }

  await assertProjectMember(issue.project, userId);
  const comments = await Comment.find({ issue: issue._id })
    .populate('author', USER_PUBLIC_FIELDS)
    .sort({ createdAt: 1 });

  return { comments };
}

export async function createComment(issueId, userId, { body }) {
  const issue = await Issue.findById(issueId);
  if (!issue) {
    throw ApiError.notFound('Issue not found');
  }

  await assertProjectMember(issue.project, userId);
  const created = await Comment.create({
    issue: issue._id,
    author: userId,
    body,
  });

  const comment = await Comment.findById(created._id).populate('author', USER_PUBLIC_FIELDS);
  return { comment };
}

export async function deleteComment(commentId, userId) {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw ApiError.notFound('Comment not found');
  }

  const issue = await Issue.findById(comment.issue);
  if (!issue) {
    throw ApiError.notFound('Parent issue not found');
  }

  const project = await assertProjectMember(issue.project, userId);
  const canDelete = isProjectOwner(project, userId) || String(comment.author) === String(userId);
  if (!canDelete) {
    throw ApiError.forbidden('Only the comment author or project owner can delete this comment');
  }

  await Comment.deleteOne({ _id: comment._id });
  return { deletedCommentId: String(comment._id) };
}
