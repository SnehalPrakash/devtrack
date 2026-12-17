import { buildValidationResult, validateTextField } from './common.js';

export function validateCreateComment(body) {
  const errors = [];
  const value = {};

  const commentBody = validateTextField(body.body, 'body', { required: true, min: 1, max: 2000 });
  if (commentBody.error) errors.push(commentBody.error);
  else value.body = commentBody.value;

  return buildValidationResult(errors, value);
}
