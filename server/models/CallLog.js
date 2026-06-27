const mongoose = require('mongoose');

const callLogSchema = new mongoose.Schema({
  surveyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Survey',
    required: true
  },
  callSid: {
    type: String,
    required: true,
    unique: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  callStatus: {
    type: String,
    enum: ['queued', 'ringing', 'in-progress', 'completed', 'failed', 'busy', 'no-answer'],
    required: true
  },
  callDuration: {
    type: Number,
    default: 0
  },
  direction: {
    type: String,
    enum: ['outbound', 'inbound'],
    default: 'outbound'
  },
  response: {
    type: Number,
    enum: [1, 2, 3, null],
    default: null
  },
  responseText: {
    type: String,
    enum: ['Interested', 'Not Interested', 'Need More Time', null],
    default: null
  },
  errorMessage: {
    type: String,
    default: null
  },
  recordingUrl: {
    type: String,
    default: null
  },
  callDate: {
    type: Date,
    default: Date.now
  },
  forwarded: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for faster queries
callLogSchema.index({ surveyId: 1 });
callLogSchema.index({ callSid: 1 });
callLogSchema.index({ phoneNumber: 1 });
callLogSchema.index({ callDate: -1 });

module.exports = mongoose.model('CallLog', callLogSchema);
