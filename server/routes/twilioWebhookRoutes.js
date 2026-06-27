const express = require('express');
const router = express.Router();
const twilioWebhookController = require('../controllers/twilioWebhookController');

// Webhook for incoming call (when call is answered)
router.post('/voice', twilioWebhookController.handleIncomingCall);

// Webhook for gathering user response
router.post('/gather', twilioWebhookController.handleGather);

// Webhook for call status updates
router.post('/status', twilioWebhookController.handleCallStatus);

module.exports = router;
