import Alert from '../models/Alert.js';
import User from '../models/User.js';

export const createAlert = async (req, res) => {
  try {
    const alertData = {
      ...req.body,
      createdBy: req.user._id
    };

    const alert = await Alert.create(alertData);
    await alert.populate('createdBy', 'name email role');

    res.status(201).json({
      status: 'success',
      data: {
        alert
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getAlerts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      severity,
      isActive = true,
      location,
      radius = 10000
    } = req.query;

    let query = {};

    // Role-based filtering
    if (req.user.role !== 'admin') {
      query.targetRoles = { $in: [req.user.role] };
    }

    if (type) query.type = type;
    if (severity) query.severity = severity;
    if (isActive !== undefined) query.isActive = isActive === 'true';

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

    const alerts = await Alert.find(query)
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Alert.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: alerts.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: {
        alerts
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    
    const alert = await Alert.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email role');

    if (!alert) {
      return res.status(404).json({
        status: 'error',
        message: 'No alert found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        alert
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const acknowledgeAlert = async (req, res) => {
  try {
    const { id } = req.params;
    
    const alert = await Alert.findById(id);
    if (!alert) {
      return res.status(404).json({
        status: 'error',
        message: 'No alert found with that ID'
      });
    }

    // Check if user already acknowledged
    const existingAck = alert.acknowledgments.find(
      ack => ack.user.toString() === req.user._id.toString()
    );

    if (!existingAck) {
      alert.acknowledgments.push({
        user: req.user._id,
        acknowledgedAt: new Date()
      });
      await alert.save();
    }

    res.status(200).json({
      status: 'success',
      message: 'Alert acknowledged successfully'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getAlertStats = async (req, res) => {
  try {
    const { timeframe = '7d' } = req.query;
    
    const timeframeMap = {
      '1d': 1,
      '7d': 7,
      '30d': 30,
      '90d': 90
    };

    const daysAgo = timeframeMap[timeframe] || 7;
    const dateFilter = new Date();
    dateFilter.setDate(dateFilter.getDate() - daysAgo);

    const stats = await Alert.aggregate([
      { $match: { createdAt: { $gte: dateFilter } } },
      {
        $group: {
          _id: null,
          totalAlerts: { $sum: 1 },
          activeAlerts: {
            $sum: { $cond: ['$isActive', 1, 0] }
          },
          criticalAlerts: {
            $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
          },
          highAlerts: {
            $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] }
          },
          outbreakAlerts: {
            $sum: { $cond: [{ $eq: ['$type', 'outbreak'] }, 1, 0] }
          }
        }
      }
    ]);

    const typeStats = await Alert.aggregate([
      { $match: { createdAt: { $gte: dateFilter } } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        overview: stats[0] || {
          totalAlerts: 0,
          activeAlerts: 0,
          criticalAlerts: 0,
          highAlerts: 0,
          outbreakAlerts: 0
        },
        typeBreakdown: typeStats
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};
