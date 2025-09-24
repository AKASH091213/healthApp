import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth.js';
import healthReportRoutes from './routes/healthReports.js';
import aiRoutes from './routes/ai.js';
import alertRoutes from './routes/alerts.js';
import userRoutes from './routes/users.js';
import clinicRoutes from './routes/clinics.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Community Health API is running',
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/health-reports', healthReportRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clinics', clinicRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: 'error',
    message: 'Something went wrong!'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Can't find ${req.originalUrl} on this server!`
  });
});

// Database connection
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/community-health';
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    
    if (error.name === 'MongooseServerSelectionError' && error.message.includes('ECONNREFUSED')) {
      console.error('\n🔧 MongoDB Connection Help:');
      console.error('   • Make sure MongoDB is installed and running');
      console.error('   • Start MongoDB with: mongod');
      console.error('   • Or use MongoDB Atlas cloud database');
      console.error('   • Check your MONGODB_URI in .env file\n');
    }
    
    process.exit(1);
  }
};

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🔗 API docs: http://localhost:${PORT}/api`);
  });
};

startServer();