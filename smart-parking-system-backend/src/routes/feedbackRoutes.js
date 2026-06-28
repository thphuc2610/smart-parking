const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validateFeedbackIdParam,
  validateSubmitFeedback,
  validateUpdateFeedbackStatus,
} = require('../validators/feedbackValidators');

// User can submit feedback
router.post('/', authMiddleware(), validateSubmitFeedback, feedbackController.submitFeedback);

// Admin routes
router.get('/all', authMiddleware(['admin']), feedbackController.getAllFeedback);
router.put('/:id', authMiddleware(['admin']), validateFeedbackIdParam, validateUpdateFeedbackStatus, feedbackController.updateFeedbackStatus);

module.exports = router;
