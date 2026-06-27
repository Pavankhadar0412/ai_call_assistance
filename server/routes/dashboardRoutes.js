const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// Get analytics
router.get('/analytics', dashboardController.getAnalytics);

// Get dashboard data
router.get('/data', dashboardController.getDashboardData);

// Download CSV
router.get('/download/csv', dashboardController.downloadCSV);

// Get call logs
router.get('/call-logs', dashboardController.getCallLogs);

module.exports = router;
