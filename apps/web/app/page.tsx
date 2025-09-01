'use client';

import { useState, useEffect } from 'react';
import { 
  Brain, 
  Users, 
  Database, 
  TrendingUp, 
  Plus, 
  Upload, 
  Play, 
  Settings,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Download,
  Eye,
  Server,
  Zap,
  BarChart3
} from 'lucide-react';

// API base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Types
interface Stats {
  totalProviders: number;
  totalModels: number;
  totalJobs: number;
  totalRevenue: number;
}

interface Action {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  href: string;
}

interface Job {
  id: string;
  model: string;
  provider: string;
  status: string;
  reward: string;
  timestamp: string;
  duration: string;
}

interface Provider {
  id: number;
  name: string;
  reputation: number;
  jobsCompleted: number;
  totalEarnings: string;
  uptime: string;
  specialties: string[];
}

interface Model {
  id: string;
  name: string;
  description: string;
  category: string;
  price: string;
  provider: string;
  accuracy: string;
  latency: string;
  usage: number;
}

export default function HomePage() {
  const [isConnected, setIsConnected] = useState(false);
  const [balance] = useState<string>('1,250.00');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for dynamic data
  const [stats, setStats] = useState<Stats>({
    totalProviders: 0,
    totalModels: 0,
    totalJobs: 0,
    totalRevenue: 0,
  });
  const [actions, setActions] = useState<Action[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [models, setModels] = useState<Model[]>([]);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch all data from the dashboard endpoint
        const response = await fetch(`${API_BASE_URL}/api/dashboard`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        setStats(data.stats);
        
        // Transform backend data to frontend format
        const transformedJobs = data.recentJobs.map((job: any) => ({
          id: job.id,
          model: job.title,
          provider: job.provider,
          status: job.status,
          reward: `${job.reward} DUCK`,
          timestamp: job.timestamp,
          duration: job.duration,
        }));
        
        const transformedProviders = data.topProviders.map((provider: any) => ({
          id: provider.id,
          name: provider.name,
          reputation: provider.reputation,
          jobsCompleted: provider.completedJobs,
          totalEarnings: `${provider.totalEarnings.toLocaleString()} DUCK`,
          uptime: `${provider.uptime}%`,
          specialties: provider.specialties,
        }));
        
        const transformedModels = data.models.map((model: any) => ({
          id: model.id,
          name: model.name,
          description: model.description,
          category: model.category,
          price: `${model.price} DUCK`,
          provider: model.provider,
          accuracy: `${model.accuracy}%`,
          latency: '2.3s',
          usage: model.downloads,
        }));
        
        // Set default actions
        setActions([
          {
            id: 1,
            title: 'Register as Provider',
            description: 'Join the network as a compute provider',
            icon: 'Server',
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            href: '/register-provider',
          },
          {
            id: 2,
            title: 'Deploy Model',
            description: 'Publish your AI model to the marketplace',
            icon: 'Brain',
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            href: '/deploy-model',
          },
          {
            id: 3,
            title: 'Request Inference',
            description: 'Submit inference jobs to the network',
            icon: 'Zap',
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            href: '/request-inference',
          },
          {
            id: 4,
            title: 'View Analytics',
            description: 'Monitor network performance and earnings',
            icon: 'BarChart3',
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
            href: '/analytics',
          },
        ]);
        
        setJobs(transformedJobs);
        setProviders(transformedProviders);
        setModels(transformedModels);
        
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
        
        // Fallback to static data if API is not available
        setStats({
          totalProviders: 156,
          totalModels: 89,
          totalJobs: 1247,
          totalRevenue: 45230,
        });
        setActions([
          {
            id: 1,
            title: 'Register as Provider',
            description: 'Join the network as a compute provider',
            icon: 'Server',
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            href: '/register-provider',
          },
          {
            id: 2,
            title: 'Deploy Model',
            description: 'Publish your AI model to the marketplace',
            icon: 'Brain',
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            href: '/deploy-model',
          },
          {
            id: 3,
            title: 'Request Inference',
            description: 'Submit inference jobs to the network',
            icon: 'Zap',
            color: 'text-purple-600',
            bgColor: 'bg-purple-50',
            href: '/request-inference',
          },
          {
            id: 4,
            title: 'View Analytics',
            description: 'Monitor network performance and earnings',
            icon: 'BarChart3',
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
            href: '/analytics',
          },
        ]);
        setJobs([
          {
            id: 'job-001',
            model: 'GPT-4 Fine-tuned',
            provider: 'AI Provider Alpha',
            status: 'completed',
            reward: '150 DUCK',
            timestamp: '2024-01-15T10:30:00Z',
            duration: '2.3s',
          },
          {
            id: 'job-002',
            model: 'Stable Diffusion XL',
            provider: 'Compute Node Beta',
            status: 'processing',
            reward: '75 DUCK',
            timestamp: '2024-01-15T09:45:00Z',
            duration: '45s',
          },
        ]);
        setProviders([
          {
            id: 1,
            name: 'AI Provider Alpha',
            reputation: 98,
            jobsCompleted: 1247,
            totalEarnings: '45,230 DUCK',
            uptime: '99.8%',
            specialties: ['NLP', 'Computer Vision'],
          },
          {
            id: 2,
            name: 'Compute Node Beta',
            reputation: 95,
            jobsCompleted: 892,
            totalEarnings: '32,150 DUCK',
            uptime: '99.5%',
            specialties: ['Image Generation', 'Audio Processing'],
          },
        ]);
        setModels([
          {
            id: 'model-001',
            name: 'GPT-4 Fine-tuned',
            description: 'Advanced language model for text generation and analysis',
            category: 'NLP',
            price: '150 DUCK',
            provider: 'AI Provider Alpha',
            accuracy: '94.2%',
            latency: '2.3s',
            usage: 1247,
          },
          {
            id: 'model-002',
            name: 'Stable Diffusion XL',
            description: 'High-quality image generation from text prompts',
            category: 'Image Generation',
            price: '75 DUCK',
            provider: 'Compute Node Beta',
            accuracy: '91.8%',
            latency: '45s',
            usage: 892,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Get icon component based on icon name
  const getIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      Server,
      Brain,
      Zap,
      BarChart3,
      Plus,
      Upload,
      Play,
      Settings,
    };
    return iconMap[iconName] || Plus;
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50';
      case 'in_progress':
      case 'processing':
        return 'text-yellow-600 bg-yellow-50';
      case 'failed':
        return 'text-red-600 bg-red-50';
      case 'pending':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'in_progress':
      case 'processing':
        return <Clock className="w-4 h-4" />;
      case 'failed':
        return <XCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading DuckInfra Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-blue-600" />
              <h1 className="ml-3 text-2xl font-bold text-gray-900">DuckInfra</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500">
                Balance: <span className="font-medium text-gray-900">{balance} DUCK</span>
              </div>
              <button
                onClick={() => setIsConnected(!isConnected)}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  isConnected
                    ? 'bg-green-100 text-green-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {isConnected ? 'Connected' : 'Connect Wallet'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <XCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                API Connection Error: {error}. Using fallback data.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Success Banner */}
      {!error && !loading && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">
                ✅ Connected to DuckInfra Backend API successfully!
              </p>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            {
              name: 'Total Providers',
              value: stats.totalProviders.toLocaleString(),
              icon: Users,
              color: 'text-blue-600',
              bgColor: 'bg-blue-50',
            },
            {
              name: 'Total Models',
              value: stats.totalModels.toLocaleString(),
              icon: Brain,
              color: 'text-green-600',
              bgColor: 'bg-green-50',
            },
            {
              name: 'Total Jobs',
              value: stats.totalJobs.toLocaleString(),
              icon: Database,
              color: 'text-purple-600',
              bgColor: 'bg-purple-50',
            },
            {
              name: 'Total Revenue',
              value: `${stats.totalRevenue.toLocaleString()} DUCK`,
              icon: TrendingUp,
              color: 'text-yellow-600',
              bgColor: 'bg-yellow-50',
            },
          ].map((stat) => (
            <div key={stat.name} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {actions.map((action) => {
                const IconComponent = getIconComponent(action.icon);
                return (
                  <button
                    key={action.id}
                    className={`p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors text-left ${action.bgColor}`}
                  >
                    <div className={`inline-flex p-2 rounded-lg ${action.bgColor}`}>
                      <IconComponent className={`h-6 w-6 ${action.color}`} />
                    </div>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">{action.title}</h3>
                    <p className="mt-1 text-xs text-gray-500">{action.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Jobs */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Recent Jobs</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {jobs.map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-gray-900">{job.model}</h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                          {getStatusIcon(job.status)}
                          <span className="ml-1">{job.status}</span>
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{job.provider}</p>
                      <div className="flex items-center mt-2 text-xs text-gray-400">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTimestamp(job.timestamp)} • {job.duration}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{job.reward}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Providers */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Top Providers</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {providers.map((provider) => (
                  <div key={provider.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-gray-900">{provider.name}</h3>
                        <div className="flex items-center">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="ml-1 text-sm font-medium text-gray-900">{provider.reputation}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {provider.jobsCompleted} jobs • {provider.uptime} uptime
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {provider.specialties.map((specialty, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{provider.totalEarnings}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Model Gallery */}
        <div className="bg-white rounded-lg shadow mt-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Model Gallery</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {models.map((model) => (
                <div key={model.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-900">{model.name}</h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {model.category}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-3">{model.description}</p>
                  <div className="space-y-2 text-xs text-gray-500">
                    <div className="flex justify-between">
                      <span>Provider:</span>
                      <span className="font-medium">{model.provider}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Accuracy:</span>
                      <span className="font-medium">{model.accuracy}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Latency:</span>
                      <span className="font-medium">{model.latency}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Usage:</span>
                      <span className="font-medium">{model.usage.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-bold text-gray-900">{model.price}</span>
                    <div className="flex space-x-2">
                      <button className="p-2 text-gray-400 hover:text-gray-600">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-600">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}