const Survey = require('../models/Survey');
const CallLog = require('../models/CallLog');
const twilio = require('twilio');
const VoiceResponse = twilio.twiml.VoiceResponse;

// Handle incoming call (when call is answered)
exports.handleIncomingCall = async (req, res) => {
  try {
    const { CallSid, From } = req.body;
    
    // Find survey by call SID
    const survey = await Survey.findOne({ callSid: CallSid });
    
    if (!survey) {
      const vr = new VoiceResponse();
      vr.say({ voice: 'woman', rate: 0.5 }, 'Sorry, we could not find your survey information.');
      vr.hangup();
      return res.type('text/xml').send(vr.toString());
    }

    // Update call log
    await CallLog.findOneAndUpdate(
      { callSid: CallSid },
      { callStatus: 'in-progress' }
    );

    const vr = new VoiceResponse();
    
    const gather = vr.gather({
      numDigits: 1,
      action: `${process.env.SERVER_URL}/api/twilio/gather`,
      method: 'POST',
      timeout: 10
    });

    gather.say(
      { voice: 'woman', rate: 0.5 },
      `Hello ${survey.fullName}, thank you for completing our survey. ` +
      `We would like to know your interest in our project. ` +
      `Press 1 if you are interested. ` +
      `Press 2 if you are not interested. ` +
      `Press 3 if you need more time to decide.`
    );

    vr.say({ voice: 'woman', rate: 0.5 }, 'We did not receive your response. Goodbye.');
    vr.hangup();

    res.type('text/xml').send(vr.toString());
  } catch (error) {
    console.error('Handle incoming call error:', error);
    const vr = new VoiceResponse();
    vr.say({ voice: 'woman', rate: 0.5 }, 'An error occurred. Goodbye.');
    vr.hangup();
    res.type('text/xml').send(vr.toString());
  }
};

// Handle gather (user response)
exports.handleGather = async (req, res) => {
  try {
    const { CallSid, Digits } = req.body;
    const response = parseInt(Digits);

    if (![1, 2, 3].includes(response)) {
      const vr = new VoiceResponse();
      vr.say({ voice: 'woman', rate: 0.5 }, 'Invalid input. Goodbye.');
      vr.hangup();
      return res.type('text/xml').send(vr.toString());
    }

    // Find survey by call SID
    const survey = await Survey.findOne({ callSid: CallSid });
    
    if (!survey) {
      const vr = new VoiceResponse();
      vr.say({ voice: 'woman', rate: 0.5 }, 'Sorry, we could not find your survey information.');
      vr.hangup();
      return res.type('text/xml').send(vr.toString());
    }

    // Update survey with response
    survey.response = response;
    survey.callStatus = 'completed';
    survey.callDate = new Date();
    
    // Update call log
    await CallLog.findOneAndUpdate(
      { callSid: CallSid },
      { 
        response: response,
        responseText: response === 1 ? 'Interested' : response === 2 ? 'Not Interested' : 'Need More Time'
      }
    );

    const vr = new VoiceResponse();

    if (response === 1) {
      // Interested - forward to owner
      survey.responseText = 'Interested';
      await survey.save();

      vr.say({ voice: 'woman', rate: 0.5 }, 'Thank you for your interest. Connecting you with the project owner now.');
      
      if (process.env.OWNER_PHONE_NUMBER) {
        vr.dial(process.env.OWNER_PHONE_NUMBER);
      } else {
        vr.say({ voice: 'woman', rate: 0.5 }, 'The project owner is currently unavailable. We will contact you shortly.');
      }
      
      await CallLog.findOneAndUpdate(
        { callSid: CallSid },
        { forwarded: true }
      );
    } else if (response === 2) {
      // Not interested
      survey.responseText = 'Not Interested';
      await survey.save();

      vr.say({ voice: 'woman', rate: 0.5 }, 'Thank you for your response. Have a great day.');
      vr.hangup();
    } else if (response === 3) {
      // Need more time
      survey.responseText = 'Need More Time';
      await survey.save();

      vr.say({ voice: 'woman', rate: 0.5 }, 'Thank you. Feel free to contact us when you are ready.');
      vr.hangup();
    }

    res.type('text/xml').send(vr.toString());
  } catch (error) {
    console.error('Handle gather error:', error);
    const vr = new VoiceResponse();
    vr.say({ voice: 'woman', rate: 0.5 }, 'An error occurred. Goodbye.');
    vr.hangup();
    res.type('text/xml').send(vr.toString());
  }
};

// Handle call status updates
exports.handleCallStatus = async (req, res) => {
  try {
    const { CallSid, CallStatus, CallDuration } = req.body;
    
    // Update call log
    await CallLog.findOneAndUpdate(
      { callSid: CallSid },
      { 
        callStatus: CallStatus,
        callDuration: parseInt(CallDuration) || 0
      }
    );

    // Update survey
    const survey = await Survey.findOne({ callSid: CallSid });
    
    if (survey) {
      if (CallStatus === 'completed' || CallStatus === 'failed' || CallStatus === 'busy' || CallStatus === 'no-answer') {
        survey.callStatus = CallStatus === 'completed' ? 'completed' : 'failed';
        survey.callDuration = parseInt(CallDuration) || 0;
        survey.callDate = new Date();
        await survey.save();
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error('Handle call status error:', error);
    res.sendStatus(500);
  }
};
