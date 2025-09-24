import React, { useState } from 'react';
import { X, AlertTriangle, MapPin, Users, Calendar, MessageSquare } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

interface AddAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddAlertModal({ isOpen, onClose, onSuccess }: AddAlertModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'update',
    severity: 'medium',
    address: '',
    radius: 5000,
    targetRoles: [] as string[],
    expiresAt: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleToggle = (role: string) => {
    setFormData(prev => ({
      ...prev,
      targetRoles: prev.targetRoles.includes(role)
        ? prev.targetRoles.filter(r => r !== role)
        : [...prev.targetRoles, role]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.message) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.targetRoles.length === 0) {
      toast.error('Please select at least one target role');
      return;
    }

    setLoading(true);
    
    try {
      const alertData = {
        title: formData.title,
        message: formData.message,
        type: formData.type,
        severity: formData.severity,
        location: formData.address ? {
          type: 'Point',
          coordinates: [0, 0], // Default coordinates - in real app would geocode address
          radius: formData.radius,
          address: formData.address
        } : undefined,
        targetRoles: formData.targetRoles,
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt) : undefined
      };

      await api.post('/alerts', alertData);
      toast.success('Alert created successfully');
      onSuccess();
      onClose();
      
      // Reset form
      setFormData({
        title: '',
        message: '',
        type: 'update',
        severity: 'medium',
        address: '',
        radius: 5000,
        targetRoles: [],
        expiresAt: ''
      });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create alert');
      console.error('Create alert error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Create New Alert</h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Alert Title *</label>
                  <div className="mt-1 relative">
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 w-full"
                      placeholder="Enter alert title"
                      required
                    />
                    <AlertTriangle className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Message *</label>
                  <div className="mt-1 relative">
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={4}
                      className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 w-full"
                      placeholder="Enter detailed alert message"
                      required
                    />
                    <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Alert Type *</label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                      required
                    >
                      <option value="outbreak">Outbreak</option>
                      <option value="prevention">Prevention</option>
                      <option value="update">Update</option>
                      <option value="emergency">Emergency</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Severity *</label>
                    <select
                      name="severity"
                      value={formData.severity}
                      onChange={handleInputChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                      required
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Location (Optional)</label>
                  <div className="mt-1 relative">
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 w-full"
                      placeholder="Enter location address"
                    />
                    <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                  {formData.address && (
                    <div className="mt-2">
                      <label className="block text-sm font-medium text-gray-700">Radius (meters)</label>
                      <input
                        type="number"
                        name="radius"
                        value={formData.radius}
                        onChange={handleInputChange}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                        min="100"
                        max="50000"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Target Roles *</label>
                  <div className="mt-2 space-y-2">
                    {[
                      { value: 'admin', label: 'Administrators' },
                      { value: 'clinic', label: 'Clinic Staff' },
                      { value: 'volunteer', label: 'Volunteers' },
                      { value: 'community', label: 'Community Members' }
                    ].map((role) => (
                      <label key={role.value} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.targetRoles.includes(role.value)}
                          onChange={() => handleRoleToggle(role.value)}
                          className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">{role.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Expiration Date (Optional)</label>
                  <div className="mt-1 relative">
                    <input
                      type="datetime-local"
                      name="expiresAt"
                      value={formData.expiresAt}
                      onChange={handleInputChange}
                      className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500 w-full"
                    />
                    <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Alert'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
