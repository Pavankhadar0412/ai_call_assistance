const Survey = require('../models/Survey');
const CallLog = require('../models/CallLog');
const twilioService = require('../services/twilioService');
const Joi = require('joi');

// Validation schema
const surveySchema = Joi.object({
  fullName: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phoneNumber: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
  collegeCompany: Joi.string().max(200).required(),
  interestArea: Joi.string().max(500).required()
});

// Submit survey
exports.submitSurvey = async (req, res) => {
  try {
    // Validate input
    const { error, value } = surveySchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: error.details[0].message 
      });
    }

    // Create new survey (allow re-submission with existing phone/email)
    const survey = new Survey(value);
    await survey.save();

    // Trigger AI call
    try {
      const callResult = await twilioService.makeCall(survey);
      
      // Update survey with call details
      survey.callStatus = 'initiated';
      survey.callSid = callResult.sid;
      survey.callAttempts = 1;
      await survey.save();

      // Create call log
      const callLog = new CallLog({
        surveyId: survey._id,
        callSid: callResult.sid,
        phoneNumber: survey.phoneNumber,
        callStatus: 'queued'
      });
      await callLog.save();

      res.status(201).json({
        message: 'Survey submitted successfully. AI call initiated.',
        survey: {
          id: survey._id,
          fullName: survey.fullName,
          email: survey.email,
          callStatus: survey.callStatus
        }
      });
    } catch (callError) {
      console.error('Call initiation failed:', callError);
      survey.callStatus = 'failed';
      await survey.save();

      res.status(201).json({
        message: 'Survey submitted successfully. Call initiation failed, will retry later.',
        survey: {
          id: survey._id,
          fullName: survey.fullName,
          email: survey.email,
          callStatus: survey.callStatus
        }
      });
    }
  } catch (error) {
    console.error('Survey submission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all surveys
exports.getAllSurveys = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const surveys = await Survey.find()
      .sort({ surveyDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Survey.countDocuments();

    res.json({
      surveys,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get surveys error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get survey by ID
exports.getSurveyById = async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id);
    
    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    res.json(survey);
  } catch (error) {
    console.error('Get survey error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
