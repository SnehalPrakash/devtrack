import { apiRequest } from './client.js';

export function listIssueComments(issueId) {
  return apiRequest(`/issues/${issueId}/comments`);
}

export function createComment(issueId, body) {
  return apiRequest(`/issues/${issueId}/comments`, { method: 'POST', body: { body } });
}

export function deleteComment(commentId) {
  return apiRequest(`/comments/${commentId}`, { method: 'DELETE' });
}
