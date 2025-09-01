import express from 'express';
import cors from 'cors';
import { Router } from 'express';

const app = express();
const PORT = process.env.API_PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const mockData = {
  stats: {
    totalProviders: 156,
    totalModels: 89,
    totalJobs: 1247,
    totalRevenue: 45230,
  },
  actions: [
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
  ],
  jobs: [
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
    {
      id: 'job-003',
      model: 'BERT Classification',
      provider: 'ML Provider Gamma',
      status: 'completed',
      reward: '25 DUCK',
      timestamp: '2024-01-15T08:20:00Z',
      duration: '0.8s',
    },
    {
      id: 'job-004',
      model: 'YOLO Object Detection',
      provider: 'Vision AI Delta',
      status: 'failed',
      reward: '0 DUCK',
      timestamp: '2024-01-15T07:15:00Z',
      duration: 'N/A',
    },
  ],
  providers: [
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
    {
      id: 3,
      name: 'ML Provider Gamma',
      reputation: 92,
      jobsCompleted: 567,
      totalEarnings: '18,750 DUCK',
      uptime: '98.9%',
      specialties: ['Classification', 'Regression'],
    },
    {
      id: 4,
      name: 'Vision AI Delta',
      reputation: 88,
      jobsCompleted: 234,
      totalEarnings: '8,920 DUCK',
      uptime: '97.2%',
      specialties: ['Object Detection', 'Segmentation'],
    },
  ],
  models: [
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
    {
      id: 'model-003',
      name: 'BERT Classification',
      description: 'Text classification and sentiment analysis',
      category: 'NLP',
      price: '25 DUCK',
      provider: 'ML Provider Gamma',
      accuracy: '89.5%',
      latency: '0.8s',
      usage: 567,
    },
    {
      id: 'model-004',
      name: 'YOLO Object Detection',
      description: 'Real-time object detection in images and video',
      category: 'Computer Vision',
      price: '50 DUCK',
      provider: 'Vision AI Delta',
      accuracy: '87.3%',
      latency: '1.2s',
      usage: 234,
    },
  ],
};

// API Routes
const apiRouter = Router();

// Get dashboard stats
apiRouter.get('/stats', (req, res) => {
  res.json(mockData.stats);
});

// Get quick actions
apiRouter.get('/actions', (req, res) => {
  res.json(mockData.actions);
});

// Get recent jobs
apiRouter.get('/jobs', (req, res) => {
  res.json(mockData.jobs);
});

// Get top providers
apiRouter.get('/providers', (req, res) => {
  res.json(mockData.providers);
});

// Get model gallery
apiRouter.get('/models', (req, res) => {
  res.json(mockData.models);
});

// Get all data
apiRouter.get('/dashboard', (req, res) => {
  res.json(mockData);
});

// Health check
apiRouter.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount API routes
app.use('/api', apiRouter);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'DuckInfra API Server',
    version: '1.0.0',
    endpoints: {
      stats: '/api/stats',
      actions: '/api/actions',
      jobs: '/api/jobs',
      providers: '/api/providers',
      models: '/api/models',
      dashboard: '/api/dashboard',
      health: '/api/health',
    },
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 DuckInfra API Server running on http://localhost:${PORT}`);
  console.log(`📊 Dashboard data available at http://localhost:${PORT}/api/dashboard`);
});

export default app;
