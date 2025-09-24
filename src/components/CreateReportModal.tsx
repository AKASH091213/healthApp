import React, { useState } from 'react';
import { X, Plus, Minus, MapPin, Calendar, User, Activity } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

interface CreateReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateReportModal({ isOpen, onClose, onSuccess }: CreateReportModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    patientInfo: {
      age: '',
      gender: 'male',
      symptoms: [''],
      severity: 'mild'
    },
    location: {
      coordinates: [0, 0],
      address: ''
    },
    testResults: {
      testType: '',
      result: 'pending',
      testDate: '',
      testKit: {
        brand: '',
        batchNumber: '',
        expiryDate: ''
      }
    },
    environmentalFactors: {
      waterSource: '',
      sanitationAccess: true,
      crowdingLevel: 'low',
      temperature: '',
      humidity: ''
    },
    followUpRequired: false,
    notes: ''
  });

  const handleInputChange = (path: string, value: any) => {
    const keys = path.split('.');
    setFormData(prev => {
      const newData = { ...prev };
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const addSymptom = () => {
    setFormData(prev => ({
      ...prev,
      patientInfo: {
        ...prev.patientInfo,
        symptoms: [...prev.patientInfo.symptoms, '']
      }
    }));
  };

  const removeSymptom = (index: number) => {
    setFormData(prev => ({
      ...prev,
      patientInfo: {
        ...prev.patientInfo,
        symptoms: prev.patientInfo.symptoms.filter((_, i) => i !== index)
      }
    }));
  };

  const updateSymptom = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      patientInfo: {
        ...prev.patientInfo,
        symptoms: prev.patientInfo.symptoms.map((symptom, i) => i === index ? value : symptom)
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientInfo.age || formData.patientInfo.symptoms.some(s => !s.trim())) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    try {
      const reportData = {
        ...formData,
        patientInfo: {
          ...formData.patientInfo,
          age: parseInt(formData.patientInfo.age),
          symptoms: formData.patientInfo.symptoms.filter(s => s.trim())
        },
        location: {
          type: 'Point',
          coordinates: formData.location.coordinates,
          address: formData.location.address
        },
        testResults: formData.testResults.testType ? {
          ...formData.testResults,
          testDate: formData.testResults.testDate ? new Date(formData.testResults.testDate) : undefined,
          testKit: formData.testResults.testKit.brand ? {
            ...formData.testResults.testKit,
            expiryDate: formData.testResults.testKit.expiryDate ? new Date(formData.testResults.testKit.expiryDate) : undefined
          } : undefined
        } : undefined,
        environmentalFactors: {
          ...formData.environmentalFactors,
          temperature: formData.environmentalFactors.temperature ? parseFloat(formData.environmentalFactors.temperature) : undefined,
          humidity: formData.environmentalFactors.humidity ? parseFloat(formData.environmentalFactors.humidity) : undefined
        }
      };

      await api.post('/health-reports', reportData);
      toast.success('Health report created successfully');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error('Failed to create health report');
      console.error('Create report error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Create Health Report</h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Patient Information */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Patient Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Age *</label>
                      <input
                        type="number"
                        value={formData.patientInfo.age}
                        onChange={(e) => handleInputChange('patientInfo.age', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Gender *</label>
                      <select
                        value={formData.patientInfo.gender}
                        onChange={(e) => handleInputChange('patientInfo.gender', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Severity *</label>
                      <select
                        value={formData.patientInfo.severity}
                        onChange={(e) => handleInputChange('patientInfo.severity', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="mild">Mild</option>
                        <option value="moderate">Moderate</option>
                        <option value="severe">Severe</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Symptoms */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-md font-medium text-gray-900 flex items-center">
                      <Activity className="h-5 w-5 mr-2" />
                      Symptoms *
                    </h4>
                    <button
                      type="button"
                      onClick={addSymptom}
                      className="inline-flex items-center px-2 py-1 border border-transparent text-sm font-medium rounded text-green-700 bg-green-100 hover:bg-green-200"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Symptom
                    </button>
                  </div>
                  <div className="space-y-2">
                    {formData.patientInfo.symptoms.map((symptom, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={symptom}
                          onChange={(e) => updateSymptom(index, e.target.value)}
                          placeholder="Enter symptom"
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                          required
                        />
                        {formData.patientInfo.symptoms.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSymptom(index)}
                            className="p-2 text-red-600 hover:text-red-800"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Location
                  </h4>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <input
                      type="text"
                      value={formData.location.address}
                      onChange={(e) => handleInputChange('location.address', e.target.value)}
                      placeholder="Enter location address"
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>

                {/* Test Results */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Test Results (Optional)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Test Type</label>
                      <input
                        type="text"
                        value={formData.testResults.testType}
                        onChange={(e) => handleInputChange('testResults.testType', e.target.value)}
                        placeholder="e.g., COVID-19, Malaria"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Result</label>
                      <select
                        value={formData.testResults.result}
                        onChange={(e) => handleInputChange('testResults.result', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="pending">Pending</option>
                        <option value="positive">Positive</option>
                        <option value="negative">Negative</option>
                        <option value="inconclusive">Inconclusive</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Test Date</label>
                      <input
                        type="date"
                        value={formData.testResults.testDate}
                        onChange={(e) => handleInputChange('testResults.testDate', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Test Kit Brand</label>
                      <input
                        type="text"
                        value={formData.testResults.testKit.brand}
                        onChange={(e) => handleInputChange('testResults.testKit.brand', e.target.value)}
                        placeholder="e.g., Abbott, Roche"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Environmental Factors */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Environmental Factors (Optional)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Water Source</label>
                      <input
                        type="text"
                        value={formData.environmentalFactors.waterSource}
                        onChange={(e) => handleInputChange('environmentalFactors.waterSource', e.target.value)}
                        placeholder="e.g., tap water, well, river"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Crowding Level</label>
                      <select
                        value={formData.environmentalFactors.crowdingLevel}
                        onChange={(e) => handleInputChange('environmentalFactors.crowdingLevel', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Temperature (°C)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.environmentalFactors.temperature}
                        onChange={(e) => handleInputChange('environmentalFactors.temperature', e.target.value)}
                        placeholder="e.g., 25.5"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Humidity (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.environmentalFactors.humidity}
                        onChange={(e) => handleInputChange('environmentalFactors.humidity', e.target.value)}
                        placeholder="e.g., 65.2"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.environmentalFactors.sanitationAccess}
                        onChange={(e) => handleInputChange('environmentalFactors.sanitationAccess', e.target.checked)}
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Sanitation access available</span>
                    </label>
                  </div>
                </div>

                {/* Additional Information */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-4">Additional Information</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Notes</label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => handleInputChange('notes', e.target.value)}
                        rows={3}
                        placeholder="Any additional information about the case..."
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                      />
                    </div>
                    <div>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.followUpRequired}
                          onChange={(e) => handleInputChange('followUpRequired', e.target.checked)}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm text-gray-700">Follow-up required</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Report'}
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
