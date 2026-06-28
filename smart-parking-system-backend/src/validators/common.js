const mongoose = require('mongoose');

const empty = (value) => value === undefined || value === null || value === '';

const labelOf = (rule) => rule.label || rule.field;

const asNumber = (value) =>
  typeof value === 'number' ? value : Number(value);

const isPlainObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const getSource = (req, source) => req[source] || {};

const validateRules = (source, rules) => (req, res, next) => {
  const data = getSource(req, source);
  const errors = [];

  for (const rule of rules) {
    const value = data[rule.field];
    let normalizedValue = value;
    const label = labelOf(rule);

    if (rule.required && empty(value)) {
      errors.push(`${label} is required`);
      continue;
    }

    if (!rule.required && empty(value)) {
      continue;
    }

    if (rule.type === 'string') {
      if (typeof value !== 'string') {
        errors.push(`${label} must be a string`);
        continue;
      }

      const trimmed = value.trim();
      data[rule.field] = trimmed;
      normalizedValue = trimmed;

      if (!rule.allowEmpty && trimmed.length === 0) {
        errors.push(`${label} cannot be empty`);
      }

      if (rule.minLength && trimmed.length < rule.minLength) {
        errors.push(`${label} must be at least ${rule.minLength} characters`);
      }

      if (rule.maxLength && trimmed.length > rule.maxLength) {
        errors.push(`${label} must be at most ${rule.maxLength} characters`);
      }

      if (rule.pattern && !rule.pattern.test(trimmed)) {
        errors.push(rule.patternMessage || `${label} has invalid format`);
      }
    }

    if (rule.type === 'number' || rule.type === 'integer') {
      const numericValue = asNumber(value);

      if (!Number.isFinite(numericValue)) {
        errors.push(`${label} must be a valid number`);
        continue;
      }

      if (rule.type === 'integer' && !Number.isInteger(numericValue)) {
        errors.push(`${label} must be an integer`);
      }

      if (rule.min !== undefined && numericValue < rule.min) {
        errors.push(`${label} must be at least ${rule.min}`);
      }

      if (rule.max !== undefined && numericValue > rule.max) {
        errors.push(`${label} must be at most ${rule.max}`);
      }
    }

    if (rule.type === 'boolean' && typeof value !== 'boolean') {
      errors.push(`${label} must be true or false`);
    }

    if (rule.type === 'objectId' && !mongoose.Types.ObjectId.isValid(value)) {
      errors.push(`${label} must be a valid id`);
    }

    if (rule.type === 'object' && !isPlainObject(value)) {
      errors.push(`${label} must be an object`);
    }

    if (rule.type === 'date') {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) {
        errors.push(`${label} must be a valid date`);
      }
    }

    if (rule.enum && !rule.enum.includes(normalizedValue)) {
      errors.push(`${label} must be one of: ${rule.enum.join(', ')}`);
    }

    if (rule.afterField && !empty(value) && !empty(data[rule.afterField])) {
      const current = new Date(value);
      const previous = new Date(data[rule.afterField]);

      if (
        !Number.isNaN(current.getTime()) &&
        !Number.isNaN(previous.getTime()) &&
        current <= previous
      ) {
        errors.push(`${label} must be after ${rule.afterField}`);
      }
    }

    if (rule.custom) {
      const customError = rule.custom(value, req);

      if (Array.isArray(customError)) {
        errors.push(...customError);
      } else if (customError) {
        errors.push(customError);
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  return next();
};

const validateBody = (rules) => validateRules('body', rules);
const validateQuery = (rules) => validateRules('query', rules);
const validateParams = (rules) => validateRules('params', rules);

module.exports = {
  isPlainObject,
  validateBody,
  validateQuery,
  validateParams,
};
