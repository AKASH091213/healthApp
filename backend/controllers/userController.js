import User from '../models/User.js';

export const createUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, language, location } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'User with this email already exists'
      });
    }
    
    if (!password || password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 6 characters'
      });
    }

    // Normalize and validate location if provided
    let normalizedLocation = undefined;
    if (location && Array.isArray(location.coordinates)) {
      let [lng, lat] = location.coordinates;
      // If lat/lng appear swapped (common), auto-correct
      if (Math.abs(lat) > 180 && Math.abs(lng) <= 90) {
        [lng, lat] = [lat, lng];
      }
      if (Math.abs(lng) > 180 || Math.abs(lat) > 90) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid coordinates. Longitude must be between -180 and 180. Latitude must be between -90 and 90.'
        });
      }
      normalizedLocation = {
        type: 'Point',
        coordinates: [lng, lat],
        address: location.address || ''
      };
    }

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: role || 'community',
      phone,
      language: language || 'en',
      location: normalizedLocation,
      isActive: true
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      status: 'success',
      data: {
        user: userResponse
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      role,
      isActive,
      search
    } = req.query;

    let query = {};

    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: users.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: {
        users
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'No user found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Only allow admins to update other users, or users to update themselves
    if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only update your own profile'
      });
    }

    const updateData = { ...req.body };

    // Normalize and validate location on update
    if (updateData.location && Array.isArray(updateData.location.coordinates)) {
      let [lng, lat] = updateData.location.coordinates;
      if (Math.abs(lat) > 180 && Math.abs(lng) <= 90) {
        [lng, lat] = [lat, lng];
      }
      if (Math.abs(lng) > 180 || Math.abs(lat) > 90) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid coordinates. Longitude must be between -180 and 180. Latitude must be between -90 and 90.'
        });
      }
      updateData.location = {
        type: 'Point',
        coordinates: [lng, lat],
        address: updateData.location.address || ''
      };
    }
    
    // Remove sensitive fields that shouldn't be updated directly
    delete updateData.password;
    delete updateData._id;
    delete updateData.createdAt;

    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'No user found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'No user found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'User deactivated successfully',
      data: {
        user
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const activateUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'No user found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'User activated successfully',
      data: {
        user
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getUserStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: {
            $sum: { $cond: ['$isActive', 1, 0] }
          },
          adminUsers: {
            $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] }
          },
          clinicUsers: {
            $sum: { $cond: [{ $eq: ['$role', 'clinic'] }, 1, 0] }
          },
          volunteerUsers: {
            $sum: { $cond: [{ $eq: ['$role', 'volunteer'] }, 1, 0] }
          },
          communityUsers: {
            $sum: { $cond: [{ $eq: ['$role', 'community'] }, 1, 0] }
          }
        }
      }
    ]);

    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(5);

    const roleStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          active: {
            $sum: { $cond: ['$isActive', 1, 0] }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        overview: stats[0] || {
          totalUsers: 0,
          activeUsers: 0,
          adminUsers: 0,
          clinicUsers: 0,
          volunteerUsers: 0,
          communityUsers: 0
        },
        recentUsers,
        roleBreakdown: roleStats
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};
