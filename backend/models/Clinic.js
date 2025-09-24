import mongoose from 'mongoose';

const clinicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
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
    address: {
      type: String,
      required: true
    }
  },
  contact: {
    phone: String,
    email: String
  },
  capacity: {
    type: Number,
    default: 50
  },
  resources: {
    testKits: Number,
    staff: Number,
    equipment: [String]
  },
  servicesOffered: [String],
  operatingHours: {
    open: String,
    close: String,
    daysOpen: [String]
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

clinicSchema.index({ location: '2dsphere' });

export default mongoose.model('Clinic', clinicSchema);