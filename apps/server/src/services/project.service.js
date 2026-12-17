import { Comment } from '../models/Comment.js';
import { Issue } from '../models/Issue.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const USER_PUBLIC_FIELDS = 'name email';

function extractId(ref) {
  return String(ref?._id || ref);
}

export function isProjectMember(project, userId) {
  const target = String(userId);
  return extractId(project.owner) === target || project.members.some((m) => extractId(m) === target);
}

export function isProjectOwner(project, userId) {
  return extractId(project.owner) === String(userId);
}

/**
 * Loads a project and verifies the user is a member.
 */
export async function assertProjectMember(projectId, userId, { populate = false } = {}) {
  let query = Project.findById(projectId);
  if (populate) {
    query = query.populate('owner', USER_PUBLIC_FIELDS).populate('members', USER_PUBLIC_FIELDS);
  }
  const project = await query;
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  if (!isProjectMember(project, userId)) {
    throw ApiError.forbidden('You do not have access to this project');
  }
  return project;
}

/**
 * Loads a project and verifies the user is its owner.
 */
export async function assertProjectOwner(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  if (!isProjectOwner(project, userId)) {
    throw ApiError.forbidden('Only the project owner can perform this action');
  }
  return project;
}

export async function listUserProjects(userId) {
  const projects = await Project.find({ members: userId })
    .populate('owner', USER_PUBLIC_FIELDS)
    .populate('members', USER_PUBLIC_FIELDS)
    .sort({ updatedAt: -1 });
  return { projects };
}

export async function createProject(userId, { name, key, description = '' }) {
  const existing = await Project.findOne({ key });
  if (existing) {
    throw ApiError.conflict(`Project key "${key}" is already in use`);
  }

  const created = await Project.create({
    name,
    key,
    description,
    owner: userId,
    members: [userId],
  });

  const project = await Project.findById(created._id)
    .populate('owner', USER_PUBLIC_FIELDS)
    .populate('members', USER_PUBLIC_FIELDS);

  return { project };
}

export async function getProjectForMember(projectId, userId) {
  const project = await assertProjectMember(projectId, userId, { populate: true });
  return { project };
}

export async function updateProject(projectId, userId, updates) {
  const project = await assertProjectOwner(projectId, userId);

  if (updates.name !== undefined) project.name = updates.name;
  if (updates.description !== undefined) project.description = updates.description;
  await project.save();

  const populated = await Project.findById(project._id)
    .populate('owner', USER_PUBLIC_FIELDS)
    .populate('members', USER_PUBLIC_FIELDS);

  return { project: populated };
}

export async function deleteProject(projectId, userId) {
  const project = await assertProjectOwner(projectId, userId);

  const issueIds = await Issue.find({ project: project._id }).distinct('_id');
  if (issueIds.length > 0) {
    await Comment.deleteMany({ issue: { $in: issueIds } });
    await Issue.deleteMany({ project: project._id });
  }
  await Project.deleteOne({ _id: project._id });

  return { deletedProjectId: String(project._id) };
}

export async function addProjectMember(projectId, userId, memberEmail) {
  const project = await assertProjectOwner(projectId, userId);

  const userToAdd = await User.findOne({ email: memberEmail });
  if (!userToAdd) {
    throw ApiError.notFound('No user found with that email address');
  }

  if (isProjectMember(project, userToAdd._id)) {
    throw ApiError.conflict('User is already a member of this project');
  }

  project.members.push(userToAdd._id);
  await project.save();

  const populated = await Project.findById(project._id)
    .populate('owner', USER_PUBLIC_FIELDS)
    .populate('members', USER_PUBLIC_FIELDS);

  return { project: populated };
}

export async function removeProjectMember(projectId, userId, targetUserId) {
  const project = await assertProjectOwner(projectId, userId);

  if (isProjectOwner(project, targetUserId)) {
    throw ApiError.badRequest('Project owner cannot be removed from the project', [
      { field: 'userId', message: 'Cannot remove the project owner' },
    ]);
  }

  if (!isProjectMember(project, targetUserId)) {
    throw ApiError.notFound('User is not a member of this project');
  }

  project.members = project.members.filter((m) => extractId(m) !== String(targetUserId));
  await project.save();

  // Clear assignments for the removed member inside this project
  await Issue.updateMany(
    { project: project._id, assignee: targetUserId },
    { $set: { assignee: null } }
  );

  const populated = await Project.findById(project._id)
    .populate('owner', USER_PUBLIC_FIELDS)
    .populate('members', USER_PUBLIC_FIELDS);

  return { project: populated };
}
