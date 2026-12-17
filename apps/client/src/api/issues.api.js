import { apiRequest } from './client.js';

export function listProjectIssues(projectId, filters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.assignee) params.set('assignee', filters.assignee);
  if (filters.search?.trim()) params.set('search', filters.search.trim());

  const query = params.toString();
  return apiRequest(`/projects/${projectId}/issues${query ? `?${query}` : ''}`);
}

export function createIssue(projectId, payload) {
  return apiRequest(`/projects/${projectId}/issues`, { method: 'POST', body: payload });
}

export function getIssue(issueId) {
  return apiRequest(`/issues/${issueId}`);
}

export function updateIssue(issueId, payload) {
  return apiRequest(`/issues/${issueId}`, { method: 'PATCH', body: payload });
}

export function deleteIssue(issueId) {
  return apiRequest(`/issues/${issueId}`, { method: 'DELETE' });
}
