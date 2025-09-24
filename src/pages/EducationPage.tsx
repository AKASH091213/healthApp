import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Play, 
  Download, 
  ExternalLink,
  FileText,
  Video,
  Image,
  Globe,
  Calendar,
  User,
  Heart,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

interface EducationResource {
  id: string;
  title: string;
  description: string;
  type: 'article' | 'video' | 'infographic' | 'guide' | 'webinar';
  category: 'prevention' | 'symptoms' | 'treatment' | 'emergency' | 'hygiene' | 'vaccination';
  language: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration?: string;
  author: string;
  publishedDate: string;
  tags: string[];
  url?: string;
  thumbnail?: string;
}

const educationResources: EducationResource[] = [
  {
    id: '1',
    title: 'Hand Hygiene Best Practices',
    description: 'Learn the proper techniques for hand washing and sanitizing to prevent the spread of diseases.',
    type: 'video',
    category: 'hygiene',
    language: 'en',
    difficulty: 'beginner',
    duration: '5 min',
    author: 'World Health Organization',
    publishedDate: '2024-01-15',
    tags: ['hygiene', 'prevention', 'hand-washing'],
    url: '#',
    thumbnail: '/api/placeholder/300/200'
  },
  {
    id: '2',
    title: 'Recognizing Early Symptoms of Common Illnesses',
    description: 'A comprehensive guide to identifying early warning signs of common community health issues.',
    type: 'article',
    category: 'symptoms',
    language: 'en',
    difficulty: 'intermediate',
    duration: '10 min',
    author: 'Community Health Center',
    publishedDate: '2024-01-10',
    tags: ['symptoms', 'diagnosis', 'early-detection'],
    url: '#'
  },
  {
    id: '3',
    title: 'Emergency Response Procedures',
    description: 'Step-by-step guide for handling health emergencies in community settings.',
    type: 'guide',
    category: 'emergency',
    language: 'en',
    difficulty: 'advanced',
    duration: '15 min',
    author: 'Emergency Medical Services',
    publishedDate: '2024-01-05',
    tags: ['emergency', 'first-aid', 'response'],
    url: '#'
  },
  {
    id: '4',
    title: 'Vaccination Schedule for All Ages',
    description: 'Complete vaccination timeline and recommendations for different age groups.',
    type: 'infographic',
    category: 'vaccination',
    language: 'en',
    difficulty: 'beginner',
    duration: '3 min',
    author: 'Centers for Disease Control',
    publishedDate: '2024-01-12',
    tags: ['vaccination', 'schedule', 'prevention'],
    url: '#',
    thumbnail: '/api/placeholder/300/200'
  },
  {
    id: '5',
    title: 'Water Safety and Sanitation',
    description: 'Essential information about water quality, treatment, and sanitation practices.',
    type: 'article',
    category: 'prevention',
    language: 'en',
    difficulty: 'intermediate',
    duration: '8 min',
    author: 'Environmental Health Agency',
    publishedDate: '2024-01-08',
    tags: ['water-safety', 'sanitation', 'prevention'],
    url: '#'
  },
  {
    id: '6',
    title: 'Mental Health During Health Crises',
    description: 'Coping strategies and mental health support during community health emergencies.',
    type: 'webinar',
    category: 'treatment',
    language: 'en',
    difficulty: 'intermediate',
    duration: '45 min',
    author: 'Mental Health Professionals',
    publishedDate: '2024-01-03',
    tags: ['mental-health', 'coping', 'support'],
    url: '#'
  }
];

export function EducationPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    type: '',
    difficulty: '',
    language: 'en'
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="h-5 w-5" />;
      case 'article': return <FileText className="h-5 w-5" />;
      case 'infographic': return <Image className="h-5 w-5" />;
      case 'guide': return <BookOpen className="h-5 w-5" />;
      case 'webinar': return <Play className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'video': return 'text-red-600 bg-red-100';
      case 'article': return 'text-blue-600 bg-blue-100';
      case 'infographic': return 'text-green-600 bg-green-100';
      case 'guide': return 'text-purple-600 bg-purple-100';
      case 'webinar': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'prevention': return <Shield className="h-4 w-4" />;
      case 'symptoms': return <AlertTriangle className="h-4 w-4" />;
      case 'treatment': return <Heart className="h-4 w-4" />;
      case 'emergency': return <AlertTriangle className="h-4 w-4" />;
      case 'hygiene': return <CheckCircle className="h-4 w-4" />;
      case 'vaccination': return <Shield className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-600 bg-green-100';
      case 'intermediate': return 'text-yellow-600 bg-yellow-100';
      case 'advanced': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const filteredResources = educationResources.filter(resource => {
    // Search filter
    const matchesSearch = searchTerm === '' || 
                         resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Category filter
    const matchesCategory = !filters.category || resource.category === filters.category;
    
    // Type filter
    const matchesType = !filters.type || resource.type === filters.type;
    
    // Difficulty filter
    const matchesDifficulty = !filters.difficulty || resource.difficulty === filters.difficulty;
    
    // Language filter - fix this to be less restrictive
    const matchesLanguage = !filters.language || resource.language === filters.language;
    
    return matchesSearch && matchesCategory && matchesType && matchesDifficulty && matchesLanguage;
  });


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-sm p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Health Education Center</h1>
            <p className="text-blue-100 mt-2">
              Access educational resources to improve community health awareness
            </p>
          </div>
          <div className="hidden sm:block">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <BookOpen className="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-blue-100">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-3">
              <div className="text-sm font-medium text-gray-500">Articles</div>
              <div className="text-2xl font-bold text-gray-900">
                {educationResources.filter(r => r.type === 'article').length}
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-red-100">
              <Video className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-3">
              <div className="text-sm font-medium text-gray-500">Videos</div>
              <div className="text-2xl font-bold text-gray-900">
                {educationResources.filter(r => r.type === 'video').length}
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-green-100">
              <Image className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-3">
              <div className="text-sm font-medium text-gray-500">Infographics</div>
              <div className="text-2xl font-bold text-gray-900">
                {educationResources.filter(r => r.type === 'infographic').length}
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-purple-100">
              <BookOpen className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-3">
              <div className="text-sm font-medium text-gray-500">Guides</div>
              <div className="text-2xl font-bold text-gray-900">
                {educationResources.filter(r => r.type === 'guide').length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 w-full"
            />
          </div>
          
          <select
            value={filters.category}
            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Categories</option>
            <option value="prevention">Prevention</option>
            <option value="symptoms">Symptoms</option>
            <option value="treatment">Treatment</option>
            <option value="emergency">Emergency</option>
            <option value="hygiene">Hygiene</option>
            <option value="vaccination">Vaccination</option>
          </select>

          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Types</option>
            <option value="article">Article</option>
            <option value="video">Video</option>
            <option value="infographic">Infographic</option>
            <option value="guide">Guide</option>
            <option value="webinar">Webinar</option>
          </select>

          <select
            value={filters.difficulty}
            onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            value={filters.language}
            onChange={(e) => setFilters(prev => ({ ...prev, language: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="pt">Portuguese</option>
            <option value="hi">Hindi</option>
            <option value="sw">Swahili</option>
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <div key={resource.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
            {resource.thumbnail && (
              <div className="h-48 bg-gray-200 flex items-center justify-center">
                <div className="text-gray-400">
                  {getTypeIcon(resource.type)}
                </div>
              </div>
            )}
            
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(resource.type)}`}>
                    {getTypeIcon(resource.type)}
                    <span className="ml-1 capitalize">{resource.type}</span>
                  </span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(resource.difficulty)}`}>
                    {resource.difficulty}
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {getCategoryIcon(resource.category)}
                  <span className="ml-1 capitalize">{resource.category}</span>
                </span>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{resource.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{resource.description}</p>
              
              <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                <div className="flex items-center">
                  <User className="h-3 w-3 mr-1" />
                  <span>{resource.author}</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  <span>{new Date(resource.publishedDate).toLocaleDateString()}</span>
                </div>
              </div>
              
              {resource.duration && (
                <div className="text-xs text-gray-500 mb-4">
                  <Clock className="h-3 w-3 inline mr-1" />
                  Duration: {resource.duration}
                </div>
              )}
              
              <div className="flex flex-wrap gap-1 mb-4">
                {resource.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700">
                    #{tag}
                  </span>
                ))}
                {resource.tags.length > 3 && (
                  <span className="text-xs text-gray-500">+{resource.tags.length - 3} more</span>
                )}
              </div>
              
              <div className="flex space-x-2">
                <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  <Play className="h-4 w-4 mr-1" />
                  View
                </button>
                <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  <Download className="h-4 w-4" />
                </button>
                <button className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No resources found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filters to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
}
