import { apiRequest } from './client.js';

export function listProjects() {
  return apiRequest('/projects');
}

export function createProject(payload) {
  return apiRequest('/projects', { method: 'POST', body: payload });
}

export function getProject(projectId) {
  return apiRequest(`/projects/${projectId}`);
}

export function updateProject(projectId, payload) {
  return apiRequest(`/projects/${projectId}`, { method: 'PATCH', body: payload });
}

export function deleteProject(projectId) {
  return apiRequest(`/projects/${projectId}`, { method: 'DELETE' });
}

export function addProjectMember(projectId, email) {
  return apiRequest(`/projects/${projectId}/members`, {
    method: 'POST',
    body: { email },
  });
}

export function removeProjectMember(projectId, userId) {
  return apiRequest(`/projects/${projectId}/members/${userId}`, {
    method: 'DELETE',
  });
}
