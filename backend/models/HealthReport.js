import mongoose from 'mongoose';

const healthReportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patientInfo: {
    age: {
      type: Number,
      required: true
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true
    },
    symptoms: [{
      type: String,
      required: true
    }],
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'mild'
    }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    },
    address: String
  },
  testResults: {
    testType: String,
    result: {
      type: String,
      enum: ['positive', 'negative', 'pending', 'inconclusive']
    },
    testDate: Date,
    testKit: {
      brand: String,
      batchNumber: String,
      expiryDate: Date
    }
  },
  environmentalFactors: {
    waterSource: String,
    sanitationAccess: Boolean,
    crowdingLevel: {
      type: String,
      enum: ['low', 'medium', 'high']
    },
    temperature: Number,
    humidity: Number
  },
  followUpRequired: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'resolved'],
    default: 'pending'
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: String
}, {
  timestamps: true
});

healthReportSchema.index({ location: '2dsphere' });
healthReportSchema.index({ createdAt: -1 });
healthReportSchema.index({ 'testResults.result': 1 });

export default mongoose.model('HealthReport', healthReportSchema);