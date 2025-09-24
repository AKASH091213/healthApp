import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  AlertTriangle, 
  Search, 
  Plus, 
  Eye, 
  Edit, 
  MapPin, 
  Calendar,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  Activity
} from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { AddAlertModal } from '../components/AddAlertModal';

interface Alert {
  _id: string;
  title: string;
  message: string;
  type: 'outbreak' | 'prevention' | 'update' | 'emergency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    type: 'Point';
    coordinates: [number, number];
    radius: number;
    address?: string;
  };
  targetRoles: string[];
  createdBy: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  isActive: boolean;
  expiresAt?: string;
  acknowledgments: Array<{
    user: string;
    acknowledgedAt: string;
  }>;
  createdAt: string;
}

export function AlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    severity: '',
    isActive: 'true'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchAlerts();
  }, [filters, pagination.page]);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: '10',
        ...(filters.type && { type: filters.type }),
        ...(filters.severity && { severity: filters.severity }),
        ...(filters.isActive && { isActive: filters.isActive })
      });

      const response = await api.get(`/alerts?${params}`);
      const { alerts, total, page, totalPages } = response.data.data;
      
      setAlerts(alerts);
      setPagination(prev => ({ ...prev, total, totalPages }));
    } catch (error: any) {
      toast.error('Failed to load alerts');
      console.error('Alerts error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledge = async (alertId: string) => {
    try {
      await api.post(`/alerts/${alertId}/acknowledge`);
      toast.success('Alert acknowledged');
      fetchAlerts();
    } catch (error: any) {
      toast.error('Failed to acknowledge alert');
    }
  };

  const handleCreateSuccess = () => {
    fetchAlerts();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'outbreak': return <Activity className="h-5 w-5" />;
      case 'prevention': return <CheckCircle className="h-5 w-5" />;
      case 'update': return <Clock className="h-5 w-5" />;
      case 'emergency': return <AlertTriangle className="h-5 w-5" />;
      default: return <AlertTriangle className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'outbreak': return 'text-red-600';
      case 'prevention': return 'text-green-600';
      case 'update': return 'text-blue-600';
      case 'emergency': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const isAcknowledged = (alert: Alert) => {
    return alert.acknowledgments.some(ack => ack.user === user?._id);
  };

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alert.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alerts & Notifications</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage health alerts and emergency notifications
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'clinic') && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Alert
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 w-full"
            />
          </div>
          
          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            <option value="">All Types</option>
            <option value="outbreak">Outbreak</option>
            <option value="prevention">Prevention</option>
            <option value="update">Update</option>
            <option value="emergency">Emergency</option>
          </select>

          <select
            value={filters.severity}
            onChange={(e) => setFilters(prev => ({ ...prev, severity: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            <option value="">All Severity</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>

          <select
            value={filters.isActive}
            onChange={(e) => setFilters(prev => ({ ...prev, isActive: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
          >
            <option value="true">Active Only</option>
            <option value="false">Inactive Only</option>
            <option value="">All Alerts</option>
          </select>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <AlertTriangle className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No alerts found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || Object.values(filters).some(f => f) 
                ? 'Try adjusting your search or filters.' 
                : 'No alerts have been created yet.'
              }
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div 
              key={alert._id} 
              className={`bg-white rounded-lg shadow-sm border-l-4 ${
                alert.severity === 'critical' ? 'border-red-500' :
                alert.severity === 'high' ? 'border-orange-500' :
                alert.severity === 'medium' ? 'border-yellow-500' :
                'border-green-500'
              }`}
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`${getTypeColor(alert.type)}`}>
                        {getTypeIcon(alert.type)}
                      </div>
                      <h3 className="text-lg font-medium text-gray-900">{alert.title}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                      {!alert.isActive && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Inactive
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-4">{alert.message}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-500">
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        <span>
                          Created by {alert.createdBy?.name || 'Unknown'} ({alert.createdBy?.role || 'user'})
                        </span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>{new Date(alert.createdAt).toLocaleDateString()}</span>
                      </div>
                      {alert.location?.address && (
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{alert.location.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 text-sm text-gray-600">
                      <p><strong>Target Roles:</strong> {alert.targetRoles.join(', ')}</p>
                      {alert.expiresAt && (
                        <p><strong>Expires:</strong> {new Date(alert.expiresAt).toLocaleDateString()}</p>
                      )}
                      <p><strong>Acknowledged by:</strong> {alert.acknowledgments.length} users</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    {!isAcknowledged(alert) && alert.isActive && (
                      <button
                        onClick={() => handleAcknowledge(alert._id)}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Acknowledge
                      </button>
                    )}
                    {isAcknowledged(alert) && (
                      <span className="inline-flex items-center px-2 py-1 text-sm font-medium text-green-800 bg-green-100 rounded-md">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Acknowledged
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing {((pagination.page - 1) * 10) + 1} to {Math.min(pagination.page * 10, pagination.total)} of {pagination.total} results
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={pagination.page === 1}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={pagination.page === pagination.totalPages}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add Alert Modal */}
      <AddAlertModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
}
