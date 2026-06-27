const mongoose = require('mongoose');

const surveySchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [2, 'Full name must be at least 2 characters'],
    maxlength: [100, 'Full name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number with country code']
  },
  collegeCompany: {
    type: String,
    required: [true, 'College/Company is required'],
    trim: true,
    maxlength: [200, 'College/Company cannot exceed 200 characters']
  },
  interestArea: {
    type: String,
    required: [true, 'Interest area is required'],
    trim: true,
    maxlength: [500, 'Interest area cannot exceed 500 characters']
  },
  callStatus: {
    type: String,
    enum: ['pending', 'initiated', 'completed', 'failed'],
    default: 'pending'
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
  callAttempts: {
    type: Number,
    default: 0
  },
  callSid: {
    type: String,
    default: null
  },
  surveyDate: {
    type: Date,
    default: Date.now
  },
  callDate: {
    type: Date,
    default: null
  },
  callDuration: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for faster queries
surveySchema.index({ email: 1 });
surveySchema.index({ phoneNumber: 1 });
surveySchema.index({ callStatus: 1 });
surveySchema.index({ surveyDate: -1 });

module.exports = mongoose.model('Survey', surveySchema);
