import * as projectService from '../services/project.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const listProjects = asyncHandler(async (req, res) => {
  const data = await projectService.listUserProjects(req.user._id);
  return sendSuccess(res, 200, data);
});

export const createProject = asyncHandler(async (req, res) => {
  const data = await projectService.createProject(req.user._id, req.body);
  return sendSuccess(res, 201, data);
});

export const getProject = asyncHandler(async (req, res) => {
  const data = await projectService.getProjectForMember(req.params.projectId, req.user._id);
  return sendSuccess(res, 200, data);
});

export const updateProject = asyncHandler(async (req, res) => {
  const data = await projectService.updateProject(req.params.projectId, req.user._id, req.body);
  return sendSuccess(res, 200, data);
});

export const deleteProject = asyncHandler(async (req, res) => {
  const data = await projectService.deleteProject(req.params.projectId, req.user._id);
  return sendSuccess(res, 200, data);
});

export const addMember = asyncHandler(async (req, res) => {
  const data = await projectService.addProjectMember(
    req.params.projectId,
    req.user._id,
    req.body.email
  );
  return sendSuccess(res, 200, data);
});

export const removeMember = asyncHandler(async (req, res) => {
  const data = await projectService.removeProjectMember(
    req.params.projectId,
    req.user._id,
    req.params.userId
  );
  return sendSuccess(res, 200, data);
});
