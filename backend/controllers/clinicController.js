import Clinic from '../models/Clinic.js';

export const createClinic = async (req, res) => {
  try {
    const clinic = await Clinic.create(req.body);

    res.status(201).json({
      status: 'success',
      data: {
        clinic
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getClinics = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      isActive = true,
      location,
      radius = 10000,
      search
    } = req.query;

    let query = {};

    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } }
      ];
    }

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

    const clinics = await Clinic.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Clinic.countDocuments(query);

    res.status(200).json({
      status: 'success',
      results: clinics.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      data: {
        clinics
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getClinicById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const clinic = await Clinic.findById(id);
    
    if (!clinic) {
      return res.status(404).json({
        status: 'error',
        message: 'No clinic found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        clinic
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const updateClinic = async (req, res) => {
  try {
    const { id } = req.params;
    
    const clinic = await Clinic.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!clinic) {
      return res.status(404).json({
        status: 'error',
        message: 'No clinic found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        clinic
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const deleteClinic = async (req, res) => {
  try {
    const { id } = req.params;
    
    const clinic = await Clinic.findByIdAndDelete(id);

    if (!clinic) {
      return res.status(404).json({
        status: 'error',
        message: 'No clinic found with that ID'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Clinic deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const getClinicStats = async (req, res) => {
  try {
    const stats = await Clinic.aggregate([
      {
        $group: {
          _id: null,
          totalClinics: { $sum: 1 },
          activeClinics: {
            $sum: { $cond: ['$isActive', 1, 0] }
          },
          totalCapacity: { $sum: '$capacity' },
          totalTestKits: { $sum: '$resources.testKits' },
          totalStaff: { $sum: '$resources.staff' }
        }
      }
    ]);

    const serviceStats = await Clinic.aggregate([
      { $unwind: '$servicesOffered' },
      {
        $group: {
          _id: '$servicesOffered',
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
          totalClinics: 0,
          activeClinics: 0,
          totalCapacity: 0,
          totalTestKits: 0,
          totalStaff: 0
        },
        topServices: serviceStats
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};
