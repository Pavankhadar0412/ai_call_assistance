const Survey = require('../models/Survey');
const CallLog = require('../models/CallLog');
const twilioService = require('../services/twilioService');

// Retry failed call
exports.retryCall = async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id);
    
    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    if (survey.callStatus === 'completed') {
      return res.status(400).json({ error: 'Call already completed' });
    }

    // Increment call attempts
    survey.callAttempts += 1;
    
    // Trigger call
    try {
      const callResult = await twilioService.makeCall(survey);
      
      survey.callStatus = 'initiated';
      survey.callSid = callResult.sid;
      await survey.save();

      // Create new call log
      const callLog = new CallLog({
        surveyId: survey._id,
        callSid: callResult.sid,
        phoneNumber: survey.phoneNumber,
        callStatus: 'queued'
      });
      await callLog.save();

      res.json({
        message: 'Call retry initiated successfully',
        survey: {
          id: survey._id,
          fullName: survey.fullName,
          callStatus: survey.callStatus,
          callAttempts: survey.callAttempts
        }
      });
    } catch (callError) {
      console.error('Call retry failed:', callError);
      survey.callStatus = 'failed';
      await survey.save();

      res.status(500).json({ error: 'Call retry failed' });
    }
  } catch (error) {
    console.error('Retry call error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Retry all failed calls
exports.retryAllFailedCalls = async (req, res) => {
  try {
    const failedSurveys = await Survey.find({ callStatus: 'failed' });
    
    const results = [];
    for (const survey of failedSurveys) {
      try {
        survey.callAttempts += 1;
        const callResult = await twilioService.makeCall(survey);
        
        survey.callStatus = 'initiated';
        survey.callSid = callResult.sid;
        await survey.save();

        const callLog = new CallLog({
          surveyId: survey._id,
          callSid: callResult.sid,
          phoneNumber: survey.phoneNumber,
          callStatus: 'queued'
        });
        await callLog.save();

        results.push({
          id: survey._id,
          fullName: survey.fullName,
          status: 'initiated',
          callSid: callResult.sid
        });
      } catch (callError) {
        console.error(`Call retry failed for ${survey._id}:`, callError);
        results.push({
          id: survey._id,
          fullName: survey.fullName,
          status: 'failed',
          error: callError.message
        });
      }
    }

    res.json({
      message: `Processed ${failedSurveys.length} failed calls`,
      results
    });
  } catch (error) {
    console.error('Retry all failed calls error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete survey
exports.deleteSurvey = async (req, res) => {
  try {
    const survey = await Survey.findByIdAndDelete(req.params.id);
    
    if (!survey) {
      return res.status(404).json({ error: 'Survey not found' });
    }

    // Delete associated call logs
    await CallLog.deleteMany({ surveyId: req.params.id });

    res.json({ message: 'Survey deleted successfully' });
  } catch (error) {
    console.error('Delete survey error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
