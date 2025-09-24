import HealthReport from '../models/HealthReport.js';
import Alert from '../models/Alert.js';
import { analyzeOutbreakRisk } from '../services/aiPredictionService.js';

export const createHealthReport = async (req, res) => {
  try {
    const reportData = {
      ...req.body,
      reportedBy: req.user._id
    };

    const healthReport = await HealthReport.create(reportData);
    await healthReport.populate('reportedBy', 'name email role');

    // Analyze outbreak risk
    const outbreakRisk = await analyzeOutbreakRisk(healthReport);
    
    if (outbreakRisk.level === 'high' || outbreakRisk.level === 'critical') {
      // Create automatic alert
      await Alert.create({
        title: `Potential Outbreak Alert - ${outbreakRisk.disease || 'Unknown'}`,
        message: `AI analysis detected ${outbreakRisk.level} outbreak risk in ${healthReport.location.address}. Immediate attention required.`,
        type: 'outbreak',
        severity: outbreakRisk.level,
        location: healthReport.location,
        targetRoles: ['admin', 'clinic'],
        createdBy: req.user._id
      });
    }

    res.status(201).json({
      status: 'success',
      data: {
        healthReport,
        outbreakRisk
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getHealthReports = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      severity,
      testResult,
      location,
      radius = 10000
    } = req.query;

    let query = {};

    // Role-based filtering
    if (req.user.role === 'volunteer' || req.user.role === 'community') {
      query.reportedBy = req.user._id;
    }

    if (status) query.status = status;
    if (severity) query['patientInfo.severity'] = severity;
    if (testResult) query['testResults.result'] = testResult;

    // Location-based filtering
    if (location) {
      const [longitude, latitude] = location.split(',').map(Number);
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: parseInt(radius)
        }
      };
    }

    const reports = await HealthReport.find(query)
      .populate('reportedBy', 'name email role')
      .populate('reviewedBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await HealthReport.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: reports.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: {
        reports
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const updateHealthReport = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Only allow certain roles to update reports
    if (!['admin', 'clinic'].includes(req.user.role)) {
      const report = await HealthReport.findById(id);
      if (report.reportedBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          status: 'error',
          message: 'You can only update your own reports'
        });
      }
    }

    const updateData = { ...req.body };
    if (['admin', 'clinic'].includes(req.user.role) && req.body.status) {
      updateData.reviewedBy = req.user._id;
    }

    const healthReport = await HealthReport.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('reportedBy', 'name email role')
     .populate('reviewedBy', 'name email role');

    if (!healthReport) {
      return res.status(404).json({
        status: 'error',
        message: 'No report found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        healthReport
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getHealthReportStats = async (req, res) => {
  try {
    const { timeframe = '7d', location, radius = 10000 } = req.query;
    
    const timeframeMap = {
      '1d': 1,
      '7d': 7,
      '30d': 30,
      '90d': 90
    };

    const daysAgo = timeframeMap[timeframe] || 7;
    const dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - daysAgo);

    let matchQuery = {
      createdAt: { $gte: dateFilter }
    };

    // Location-based filtering for stats
    if (location) {
      const [longitude, latitude] = location.split(',').map(Number);
      matchQuery.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: parseInt(radius)
        }
      };
    }

    const stats = await HealthReport.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          positiveTests: {
            $sum: {
              $cond: [{ $eq: ['$testResults.result', 'positive'] }, 1, 0]
            }
          },
          pendingReports: {
            $sum: {
              $cond: [{ $eq: ['$status', 'pending'] }, 1, 0]
            }
          },
          severeCases: {
            $sum: {
              $cond: [{ $eq: ['$patientInfo.severity', 'severe'] }, 1, 0]
            }
          }
        }
      }
    ]);

    const symptomStats = await HealthReport.aggregate([
      { $match: matchQuery },
      { $unwind: '$patientInfo.symptoms' },
      {
        $group: {
          _id: '$patientInfo.symptoms',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        overview: stats[0] || {
          totalReports: 0,
          positiveTests: 0,
          pendingReports: 0,
          severeCases: 0
        },
        topSymptoms: symptomStats
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};