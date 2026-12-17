import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalizes a trimmed string input and checks length bounds.
 */
export function validateTextField(raw, field, { required = false, min = 1, max = 5000 } = {}) {
  if (raw === undefined || raw === null) {
    if (required) {
      return { error: { field, message: `${field} is required` } };
    }
    return { present: false };
  }

  if (typeof raw !== 'string') {
    return { error: { field, message: `${field} must be a string` } };
  }

  const trimmed = raw.trim();
  if (required && trimmed.length === 0) {
    return { error: { field, message: `${field} is required` } };
  }

  if (trimmed.length > 0 && trimmed.length < min) {
    return { error: { field, message: `${field} must be at least ${min} characters` } };
  }

  if (trimmed.length > max) {
    return { error: { field, message: `${field} must be at most ${max} characters` } };
  }

  return { present: true, value: trimmed };
}

/**
 * Validates an email string.
 */
export function validateEmailField(raw, field = 'email') {
  const textCheck = validateTextField(raw, field, { required: true, min: 3, max: 254 });
  if (textCheck.error) return textCheck;

  const normalized = textCheck.value.toLowerCase();
  if (!EMAIL_REGEX.test(normalized)) {
    return { error: { field, message: 'Valid email is required' } };
  }
  return { present: true, value: normalized };
}

/**
 * Validates that an optional field is either null/empty or a valid MongoDB ObjectId.
 */
export function validateOptionalObjectId(raw, field) {
  if (raw === undefined) return { present: false };
  if (raw === null || raw === '') return { present: true, value: null };
  if (typeof raw !== 'string' || !mongoose.Types.ObjectId.isValid(raw)) {
    return { error: { field, message: `${field} must be a valid identifier or null` } };
  }
  return { present: true, value: raw };
}

/**
 * Validates an enum value against an allowed list.
 */
export function validateEnumField(raw, field, allowedValues) {
  if (raw === undefined) return { present: false };
  if (typeof raw !== 'string' || !allowedValues.includes(raw)) {
    return {
      error: {
        field,
        message: `${field} must be one of: ${allowedValues.join(', ')}`,
      },
    };
  }
  return { present: true, value: raw };
}

/**
 * Helper to return standard validator output.
 */
export function buildValidationResult(errors, value) {
  return {
    valid: errors.length === 0,
    errors,
    value,
  };
}
