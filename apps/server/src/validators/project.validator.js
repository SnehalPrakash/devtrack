import { buildValidationResult, validateEmailField, validateTextField } from './common.js';

const KEY_REGEX = /^[A-Z0-9]{2,10}$/;

export function validateCreateProject(body) {
  const errors = [];
  const value = {};

  const name = validateTextField(body.name, 'name', { required: true, min: 2, max: 100 });
  if (name.error) errors.push(name.error);
  else value.name = name.value;

  const keyCheck = validateTextField(body.key, 'key', { required: true, min: 2, max: 10 });
  if (keyCheck.error) {
    errors.push(keyCheck.error);
  } else {
    const normalizedKey = keyCheck.value.toUpperCase();
    if (!KEY_REGEX.test(normalizedKey)) {
      errors.push({ field: 'key', message: 'key must be 2-10 uppercase letters or digits' });
    } else {
      value.key = normalizedKey;
    }
  }

  const description = validateTextField(body.description, 'description', {
    required: false,
    min: 0,
    max: 1000,
  });
  if (description.error) errors.push(description.error);
  else if (description.present) value.description = description.value;

  return buildValidationResult(errors, value);
}

export function validateUpdateProject(body) {
  const errors = [];
  const value = {};

  const name = validateTextField(body.name, 'name', { required: false, min: 2, max: 100 });
  if (name.error) errors.push(name.error);
  else if (name.present) {
    if (name.value.length === 0) {
      errors.push({ field: 'name', message: 'name cannot be empty' });
    } else {
      value.name = name.value;
    }
  }

  const description = validateTextField(body.description, 'description', {
    required: false,
    min: 0,
    max: 1000,
  });
  if (description.error) errors.push(description.error);
  else if (description.present) value.description = description.value;

  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push({ field: 'body', message: 'At least one updatable field (name or description) is required' });
  }

  return buildValidationResult(errors, value);
}

export function validateAddMember(body) {
  const errors = [];
  const value = {};

  const email = validateEmailField(body.email, 'email');
  if (email.error) errors.push(email.error);
  else value.email = email.value;

  return buildValidationResult(errors, value);
}
