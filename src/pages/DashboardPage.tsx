import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Activity, 
  Users, 
  AlertTriangle, 
  TrendingUp,
  FileText,
  MapPin,
  Calendar,
  BarChart3
} from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalReports: number;
  positiveTests: number;
  pendingReports: number;
  severeCases: number;
}

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalReports: 0,
    positiveTests: 0,
    pendingReports: 0,
    severeCases: 0
  });
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, reportsResponse] = await Promise.all([
        api.get('/health-reports/stats?timeframe=7d'),
        api.get('/health-reports?limit=5&page=1')
      ]);

      setStats(statsResponse.data.data.overview);
      setRecentReports(reportsResponse.data.data.reports);
    } catch (error: any) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleSpecificGreeting = () => {
    switch (user?.role) {
      case 'admin':
        return 'System Overview';
      case 'clinic':
        return 'Clinical Dashboard';
      case 'volunteer':
        return 'Community Health Status';
      case 'community':
        return 'Your Health Reports';
      default:
        return 'Health Dashboard';
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }: any) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4 flex-1">
          <div className="text-sm font-medium text-gray-500">{title}</div>
          <div className="text-2xl font-bold text-gray-900">{loading ? '...' : value}</div>
          {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-lg shadow-sm p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{getRoleSpecificGreeting()}</h1>
            <p className="text-green-100 mt-2">
              Welcome back, {user?.name}. Here's your health system overview.
            </p>
          </div>
          <div className="hidden sm:block">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <Calendar className="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Reports"
          value={stats.totalReports}
          icon={FileText}
          color="bg-blue-500"
          subtitle="Last 7 days"
        />
        <StatCard
          title="Positive Tests"
          value={stats.positiveTests}
          icon={AlertTriangle}
          color="bg-red-500"
          subtitle={`${stats.totalReports > 0 ? Math.round((stats.positiveTests / stats.totalReports) * 100) : 0}% positivity rate`}
        />
        <StatCard
          title="Pending Review"
          value={stats.pendingReports}
          icon={Activity}
          color="bg-yellow-500"
          subtitle="Needs attention"
        />
        <StatCard
          title="Severe Cases"
          value={stats.severeCases}
          icon={TrendingUp}
          color="bg-orange-500"
          subtitle="Urgent priority"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Reports */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <FileText className="h-5 w-5 mr-2 text-gray-500" />
              Recent Reports
            </h3>
          </div>
          <div className="p-6">
            {recentReports.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No reports yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating your first health report.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentReports.map((report: any) => (
                  <div
                    key={report._id}
                    className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                  >
                    <div className={`p-2 rounded-full ${
                      report.patientInfo.severity === 'severe' ? 'bg-red-100' :
                      report.patientInfo.severity === 'moderate' ? 'bg-yellow-100' : 'bg-green-100'
                    }`}>
                      <Activity className={`h-4 w-4 ${
                        report.patientInfo.severity === 'severe' ? 'text-red-600' :
                        report.patientInfo.severity === 'moderate' ? 'text-yellow-600' : 'text-green-600'
                      }`} />
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">
                          {report.patientInfo.symptoms.slice(0, 2).join(', ')}
                          {report.patientInfo.symptoms.length > 2 && '...'}
                        </p>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          report.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {report.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Reported by {report.reportedBy.name} • {new Date(report.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          </div>
          <div className="p-6 space-y-4">
            {user?.role === 'community' || user?.role === 'volunteer' ? (
              <>
                <button className="w-full flex items-center p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors duration-200">
                  <FileText className="h-5 w-5 text-green-600 mr-3" />
                  <span className="text-sm font-medium text-green-900">Create New Report</span>
                </button>
                <button className="w-full flex items-center p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200">
                  <MapPin className="h-5 w-5 text-blue-600 mr-3" />
                  <span className="text-sm font-medium text-blue-900">Find Nearest Clinic</span>
                </button>
              </>
            ) : null}
            
            {user?.role === 'clinic' || user?.role === 'admin' ? (
              <>
                <button className="w-full flex items-center p-3 text-left bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors duration-200">
                  <AlertTriangle className="h-5 w-5 text-orange-600 mr-3" />
                  <span className="text-sm font-medium text-orange-900">Review Pending Reports</span>
                </button>
                <button className="w-full flex items-center p-3 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors duration-200">
                  <BarChart3 className="h-5 w-5 text-purple-600 mr-3" />
                  <span className="text-sm font-medium text-purple-900">Generate Analytics</span>
                </button>
              </>
            ) : null}

            {user?.role === 'admin' ? (
              <>
                <button className="w-full flex items-center p-3 text-left bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200">
                  <AlertTriangle className="h-5 w-5 text-red-600 mr-3" />
                  <span className="text-sm font-medium text-red-900">Create Alert</span>
                </button>
                <button className="w-full flex items-center p-3 text-left bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors duration-200">
                  <Users className="h-5 w-5 text-indigo-600 mr-3" />
                  <span className="text-sm font-medium text-indigo-900">Manage Users</span>
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">System Status</h3>
          <div className="flex items-center">
            <div className="h-2 w-2 bg-green-400 rounded-full mr-2"></div>
            <span className="text-sm text-gray-600">All systems operational</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">99.9%</div>
            <div className="text-sm text-gray-500">System Uptime</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">24/7</div>
            <div className="text-sm text-gray-500">Monitoring Active</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">Real-time</div>
            <div className="text-sm text-gray-500">Data Sync</div>
          </div>
        </div>
      </div>
    </div>
  );
}