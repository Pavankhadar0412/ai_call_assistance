const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';

// Only initialize Twilio client if credentials are provided
let client = null;
if (accountSid && authToken && accountSid.startsWith('AC')) {
  client = twilio(accountSid, authToken);
}

// Make outbound call
const makeCall = async (survey) => {
  if (!client) {
    console.warn('Twilio client not initialized. Skipping call.');
    throw new Error('Twilio credentials not configured');
  }

  try {
    const call = await client.calls.create({
      to: survey.phoneNumber,
      from: twilioPhoneNumber,
      url: `${serverUrl}/api/twilio/voice`,
      statusCallback: `${serverUrl}/api/twilio/status`,
      statusCallbackEvent: ['completed', 'failed', 'busy', 'no-answer'],
      statusCallbackMethod: 'POST'
    });

    return call;
  } catch (error) {
    console.error('Twilio call error:', error);
    throw error;
  }
};

// Get call details
const getCallDetails = async (callSid) => {
  if (!client) {
    console.warn('Twilio client not initialized.');
    throw new Error('Twilio credentials not configured');
  }

  try {
    const call = await client.calls(callSid).fetch();
    return call;
  } catch (error) {
    console.error('Get call details error:', error);
    throw error;
  }
};

// Get call recordings
const getCallRecordings = async (callSid) => {
  if (!client) {
    console.warn('Twilio client not initialized.');
    throw new Error('Twilio credentials not configured');
  }

  try {
    const recordings = await client.calls(callSid).recordings.list();
    return recordings;
  } catch (error) {
    console.error('Get call recordings error:', error);
    throw error;
  }
};

module.exports = {
  makeCall,
  getCallDetails,
  getCallRecordings
};
