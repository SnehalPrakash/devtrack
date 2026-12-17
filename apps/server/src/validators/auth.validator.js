import { buildValidationResult, validateEmailField, validateTextField } from './common.js';

export function validateRegister(body) {
  const errors = [];
  const value = {};

  const name = validateTextField(body.name, 'name', { required: true, min: 2, max: 80 });
  if (name.error) errors.push(name.error);
  else value.name = name.value;

  const email = validateEmailField(body.email, 'email');
  if (email.error) errors.push(email.error);
  else value.email = email.value;

  if (typeof body.password !== 'string' || body.password.length < 6 || body.password.length > 128) {
    errors.push({ field: 'password', message: 'password must be between 6 and 128 characters' });
  } else {
    value.password = body.password;
  }

  return buildValidationResult(errors, value);
}

export function validateLogin(body) {
  const errors = [];
  const value = {};

  const email = validateEmailField(body.email, 'email');
  if (email.error) errors.push(email.error);
  else value.email = email.value;

  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.push({ field: 'password', message: 'password is required' });
  } else {
    value.password = body.password;
  }

  return buildValidationResult(errors, value);
}
