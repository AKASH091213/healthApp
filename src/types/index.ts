export interface User {
  _id: string;
  email: string;
  name: string;
  role: 'admin' | 'clinic' | 'volunteer' | 'community';
  location?: {
    type: 'Point';
    coordinates: [number, number];
    address?: string;
  };
  phone?: string;
  language: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
}

export interface HealthReport {
  _id: string;
  reportedBy: User;
  patientInfo: {
    age: number;
    gender: 'male' | 'female' | 'other';
    symptoms: string[];
    severity: 'mild' | 'moderate' | 'severe';
  };
  location: {
    type: 'Point';
    coordinates: [number, number];
    address?: string;
  };
  testResults?: {
    testType?: string;
    result?: 'positive' | 'negative' | 'pending' | 'inconclusive';
    testDate?: Date;
    testKit?: {
      brand?: string;
      batchNumber?: string;
      expiryDate?: Date;
    };
  };
  environmentalFactors?: {
    waterSource?: string;
    sanitationAccess?: boolean;
    crowdingLevel?: 'low' | 'medium' | 'high';
    temperature?: number;
    humidity?: number;
  };
  followUpRequired: boolean;
  status: 'pending' | 'reviewed' | 'resolved';
  reviewedBy?: User;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Alert {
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
  targetRoles: ('admin' | 'clinic' | 'volunteer' | 'community')[];
  createdBy: User;
  isActive: boolean;
  expiresAt?: Date;
  createdAt: Date;
}

export interface OutbreakRisk {
  riskScore: number;
  level: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: string[];
  disease?: string;
  recommendations: string[];
}

export interface HealthStats {
  totalReports: number;
  positiveTests: number;
  pendingReports: number;
  severeCases: number;
}