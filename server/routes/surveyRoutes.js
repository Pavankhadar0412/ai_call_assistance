const express = require('express');
const router = express.Router();
const surveyController = require('../controllers/surveyController');

// Submit survey
router.post('/', surveyController.submitSurvey);

// Get all surveys
router.get('/', surveyController.getAllSurveys);

// Get survey by ID
router.get('/:id', surveyController.getSurveyById);

module.exports = router;
