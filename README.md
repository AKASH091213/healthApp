# Community Health Reporting System

A comprehensive health reporting and management system built with React, TypeScript, Node.js, and MongoDB.

## Features

### 🏥 **Health Reports Management**
- Create, view, and manage health reports
- AI-powered outbreak risk analysis
- Comprehensive patient information tracking
- Environmental factors monitoring
- Test results management

### 🚨 **Alerts & Notifications**
- Real-time health alerts
- Role-based notification system
- Emergency outbreak notifications
- Acknowledgment tracking

### 📚 **Health Education Center**
- Educational resources and materials
- Multiple content types (articles, videos, infographics)
- Categorized by health topics
- Multi-language support

### 👥 **User Management**
- Role-based access control (Admin, Clinic, Volunteer, Community)
- User profile management
- Activity tracking and statistics

### ⚙️ **System Settings**
- Comprehensive settings management
- Notification preferences
- Security settings
- System monitoring

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hook Form** for form management
- **Axios** for API calls
- **Lucide React** for icons
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests
- **Multer** for file uploads
- **Nodemailer** for email notifications

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Set up environment variables**
   
   Create a `.env` file in the `backend` directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/community-health
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRES_IN=7d
   PORT=3001
   NODE_ENV=development
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas cloud database
   ```

6. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

7. **Start the frontend development server**
   ```bash
   npm run dev
   ```

8. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

## Demo Accounts

The system comes with pre-configured demo accounts:

- **Admin**: admin@healthguard.com / password123
- **Clinic**: clinic@healthguard.com / password123
- **Volunteer**: volunteer@healthguard.com / password123
- **Community**: community@healthguard.com / password123

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Health Reports
- `GET /api/health-reports` - Get health reports
- `POST /api/health-reports` - Create health report
- `PATCH /api/health-reports/:id` - Update health report
- `GET /api/health-reports/stats` - Get report statistics

### Alerts
- `GET /api/alerts` - Get alerts
- `POST /api/alerts` - Create alert
- `PATCH /api/alerts/:id` - Update alert
- `POST /api/alerts/:id/acknowledge` - Acknowledge alert
- `GET /api/alerts/stats` - Get alert statistics

### Users
- `GET /api/users` - Get users (Admin only)
- `GET /api/users/stats` - Get user statistics (Admin only)
- `PATCH /api/users/:id` - Update user
- `PATCH /api/users/:id/activate` - Activate user (Admin only)
- `PATCH /api/users/:id/deactivate` - Deactivate user (Admin only)

### Clinics
- `GET /api/clinics` - Get clinics
- `POST /api/clinics` - Create clinic (Admin only)
- `GET /api/clinics/:id` - Get clinic by ID
- `PATCH /api/clinics/:id` - Update clinic (Admin only)
- `DELETE /api/clinics/:id` - Delete clinic (Admin only)
- `GET /api/clinics/stats` - Get clinic statistics

### AI Predictions
- `GET /api/ai/outbreak-prediction` - Get outbreak predictions (Admin/Clinic only)

## User Roles

### Admin
- Full system access
- User management
- System settings
- All health reports and alerts
- AI predictions and analytics

### Clinic Staff
- Health report management
- Alert creation and management
- User profile management
- AI predictions and analytics

### Volunteer
- Health report creation and viewing
- Alert acknowledgment
- Educational resources access

### Community Member
- Health report creation
- Educational resources access
- Basic dashboard view

## Features in Detail

### Health Reports
- **Comprehensive Data Collection**: Patient demographics, symptoms, test results, environmental factors
- **AI Risk Analysis**: Automatic outbreak risk assessment based on symptoms and environmental factors
- **Location Tracking**: GPS coordinates and address information
- **Status Management**: Pending, reviewed, resolved workflow
- **Role-based Access**: Different access levels based on user role

### Alerts System
- **Real-time Notifications**: Immediate alert distribution
- **Severity Levels**: Low, medium, high, critical classification
- **Targeted Distribution**: Role-based and location-based targeting
- **Acknowledgment Tracking**: User acknowledgment status
- **Expiration Management**: Time-based alert expiration

### Education Center
- **Multi-format Content**: Articles, videos, infographics, guides, webinars
- **Categorized Resources**: Prevention, symptoms, treatment, emergency, hygiene, vaccination
- **Difficulty Levels**: Beginner, intermediate, advanced
- **Multi-language Support**: English, Spanish, French, Portuguese, Hindi, Swahili
- **Search and Filter**: Advanced filtering by category, type, difficulty, language

### User Management
- **Role-based Access Control**: Granular permissions system
- **Profile Management**: Comprehensive user profile settings
- **Activity Tracking**: User activity and login history
- **Status Management**: User activation/deactivation
- **Search and Filter**: Advanced user search capabilities

## Development

### Project Structure
```
project/
├── backend/                 # Backend API
│   ├── controllers/        # Route controllers
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── services/          # Business logic services
│   └── server.js          # Express server
├── src/                   # Frontend React app
│   ├── components/        # Reusable components
│   ├── contexts/          # React contexts
│   ├── hooks/            # Custom hooks
│   ├── pages/            # Page components
│   ├── types/            # TypeScript types
│   └── utils/            # Utility functions
└── README.md
```

### Available Scripts

#### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

#### Backend
- `npm run dev` - Start development server with watch mode
- `npm start` - Start production server

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.
