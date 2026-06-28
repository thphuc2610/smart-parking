const { validateBody } = require('./common');

const emailPattern = /^[^\s@]+@[^\s@]+$/;
const phonePattern = /^[0-9+\-\s()]{8,20}$/;

exports.validateRegister = validateBody([
  { field: 'name', label: 'Name', required: true, type: 'string', minLength: 2, maxLength: 80 },
  {
    field: 'email',
    label: 'Email',
    required: true,
    type: 'string',
    maxLength: 120,
    pattern: emailPattern,
    patternMessage: 'Email must be valid',
  },
  {
    field: 'phone',
    label: 'Phone',
    required: true,
    type: 'string',
    pattern: phonePattern,
    patternMessage: 'Phone must be valid',
  },
  { field: 'password', label: 'Password', required: true, type: 'string', minLength: 6, maxLength: 128 },
]);

exports.validateLogin = validateBody([
  {
    field: 'email',
    label: 'Email',
    required: true,
    type: 'string',
    pattern: emailPattern,
    patternMessage: 'Email must be valid',
  },
  { field: 'password', label: 'Password', required: true, type: 'string', minLength: 1, maxLength: 128 },
]);
