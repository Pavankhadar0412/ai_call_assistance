const express = require('express');
const router = express.Router();
const callController = require('../controllers/callController');

// Retry call
router.post('/retry/:id', callController.retryCall);

// Retry all failed calls
router.post('/retry-all', callController.retryAllFailedCalls);

// Delete survey
router.delete('/:id', callController.deleteSurvey);

module.exports = router;
