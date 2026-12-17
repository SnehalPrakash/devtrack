import mongoose from 'mongoose';
import { ISSUE_PRIORITIES, ISSUE_STATUSES } from '../models/Issue.js';
import {
  buildValidationResult,
  validateEnumField,
  validateOptionalObjectId,
  validateTextField,
} from './common.js';

export function validateCreateIssue(body) {
  const errors = [];
  const value = {};

  const title = validateTextField(body.title, 'title', { required: true, min: 3, max: 160 });
  if (title.error) errors.push(title.error);
  else value.title = title.value;

  const description = validateTextField(body.description, 'description', {
    required: false,
    min: 0,
    max: 5000,
  });
  if (description.error) errors.push(description.error);
  else if (description.present) value.description = description.value;

  const status = validateEnumField(body.status, 'status', ISSUE_STATUSES);
  if (status.error) errors.push(status.error);
  else if (status.present) value.status = status.value;

  const priority = validateEnumField(body.priority, 'priority', ISSUE_PRIORITIES);
  if (priority.error) errors.push(priority.error);
  else if (priority.present) value.priority = priority.value;

  const assigneeId = validateOptionalObjectId(body.assigneeId, 'assigneeId');
  if (assigneeId.error) errors.push(assigneeId.error);
  else if (assigneeId.present) value.assigneeId = assigneeId.value;

  return buildValidationResult(errors, value);
}

export function validateUpdateIssue(body) {
  const errors = [];
  const value = {};

  const title = validateTextField(body.title, 'title', { required: false, min: 3, max: 160 });
  if (title.error) errors.push(title.error);
  else if (title.present) {
    if (title.value.length === 0) {
      errors.push({ field: 'title', message: 'title cannot be empty' });
    } else {
      value.title = title.value;
    }
  }

  const description = validateTextField(body.description, 'description', {
    required: false,
    min: 0,
    max: 5000,
  });
  if (description.error) errors.push(description.error);
  else if (description.present) value.description = description.value;

  const status = validateEnumField(body.status, 'status', ISSUE_STATUSES);
  if (status.error) errors.push(status.error);
  else if (status.present) value.status = status.value;

  const priority = validateEnumField(body.priority, 'priority', ISSUE_PRIORITIES);
  if (priority.error) errors.push(priority.error);
  else if (priority.present) value.priority = priority.value;

  const assigneeId = validateOptionalObjectId(body.assigneeId, 'assigneeId');
  if (assigneeId.error) errors.push(assigneeId.error);
  else if (assigneeId.present) value.assigneeId = assigneeId.value;

  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push({ field: 'body', message: 'At least one issue field to update is required' });
  }

  return buildValidationResult(errors, value);
}

export function validateIssueFilters(query) {
  const errors = [];
  const value = {};

  if (query.status !== undefined && query.status !== '') {
    const status = validateEnumField(query.status, 'status', ISSUE_STATUSES);
    if (status.error) errors.push(status.error);
    else value.status = status.value;
  }

  if (query.priority !== undefined && query.priority !== '') {
    const priority = validateEnumField(query.priority, 'priority', ISSUE_PRIORITIES);
    if (priority.error) errors.push(priority.error);
    else value.priority = priority.value;
  }

  if (query.assignee !== undefined && query.assignee !== '') {
    if (query.assignee === 'unassigned') {
      value.assignee = 'unassigned';
    } else if (typeof query.assignee === 'string' && mongoose.Types.ObjectId.isValid(query.assignee)) {
      value.assignee = query.assignee;
    } else {
      errors.push({ field: 'assignee', message: 'assignee filter must be a valid user ID or "unassigned"' });
    }
  }

  if (query.search !== undefined && query.search !== '') {
    const search = validateTextField(query.search, 'search', { required: false, min: 1, max: 100 });
    if (search.error) errors.push(search.error);
    else if (search.value) value.search = search.value;
  }

  return buildValidationResult(errors, value);
}
