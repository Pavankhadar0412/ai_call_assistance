const Survey = require('../models/Survey');
const CallLog = require('../models/CallLog');
const { Parser } = require('json2csv');

// Get dashboard analytics
exports.getAnalytics = async (req, res) => {
  try {
    const totalSurveys = await Survey.countDocuments();
    const completedCalls = await Survey.countDocuments({ callStatus: 'completed' });
    const pendingCalls = await Survey.countDocuments({ callStatus: 'pending' });
    const failedCalls = await Survey.countDocuments({ callStatus: 'failed' });
    
    const interested = await Survey.countDocuments({ response: 1 });
    const notInterested = await Survey.countDocuments({ response: 2 });
    const needMoreTime = await Survey.countDocuments({ response: 3 });

    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    
    const surveysLast7Days = await Survey.countDocuments({
      surveyDate: { $gte: last7Days }
    });

    const avgCallDuration = await Survey.aggregate([
      { $match: { callDuration: { $gt: 0 } } },
      { $group: { _id: null, avgDuration: { $avg: '$callDuration' } } }
    ]);

    res.json({
      totalSurveys,
      completedCalls,
      pendingCalls,
      failedCalls,
      interested,
      notInterested,
      needMoreTime,
      surveysLast7Days,
      avgCallDuration: avgCallDuration[0]?.avgDuration || 0,
      responseRate: totalSurveys > 0 ? ((interested + notInterested + needMoreTime) / totalSurveys * 100).toFixed(2) : 0
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all survey data for dashboard
exports.getDashboardData = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    const query = status ? { callStatus: status } : {};

    const surveys = await Survey.find(query)
      .sort({ surveyDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Survey.countDocuments(query);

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
    console.error('Get dashboard data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Download survey responses as CSV
exports.downloadCSV = async (req, res) => {
  try {
    const surveys = await Survey.find().sort({ surveyDate: -1 });

    const fields = [
      'fullName',
      'email',
      'phoneNumber',
      'collegeCompany',
      'interestArea',
      'callStatus',
      'response',
      'responseText',
      'surveyDate',
      'callDate',
      'callDuration'
    ];

    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(surveys);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=survey_responses.csv');
    res.send(csv);
  } catch (error) {
    console.error('Download CSV error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get call logs
exports.getCallLogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const callLogs = await CallLog.find()
      .populate('surveyId', 'fullName email phoneNumber')
      .sort({ callDate: -1 })
      .skip(skip)
      .limit(limit);

    const total = await CallLog.countDocuments();

    res.json({
      callLogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get call logs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
