const { validateBody, validateParams } = require('./common');

exports.validateSubmitFeedback = validateBody([
  { field: 'subject', label: 'Subject', required: true, type: 'string', minLength: 2, maxLength: 160 },
  { field: 'message', label: 'Message', required: true, type: 'string', minLength: 2, maxLength: 2000 },
  { field: 'rating', label: 'Rating', type: 'integer', min: 1, max: 5 },
]);

exports.validateFeedbackIdParam = validateParams([
  { field: 'id', label: 'Feedback id', required: true, type: 'objectId' },
]);

exports.validateUpdateFeedbackStatus = validateBody([
  { field: 'status', label: 'Feedback status', required: true, type: 'string', enum: ['pending', 'reviewed', 'resolved'] },
]);
