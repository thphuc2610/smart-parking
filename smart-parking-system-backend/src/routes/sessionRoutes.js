const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validateActiveSessionsQuery,
  validateSessionIdParam,
} = require('../validators/sessionValidators');

router.use(authMiddleware(['staff', 'admin']));

router.get('/active', validateActiveSessionsQuery, sessionController.getActiveSessions);
router.get('/:sessionId', validateSessionIdParam, sessionController.getSessionById);

module.exports = router;
