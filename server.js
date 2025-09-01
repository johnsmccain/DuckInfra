const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data for DuckInfra
const mockData = {
  stats: {
    totalProviders: 156,
    totalModels: 89,
    totalJobs: 1247,
    totalRevenue: 45230
  },
  recentJobs: [
    {
      id: 'job-001',
      title: 'Image Classification - ResNet50',
      provider: 'AI Provider Alpha',
      status: 'completed',
      reward: 150,
      duration: '2h 15m',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'job-002',
      title: 'Text Generation - GPT-3 Fine-tune',
      provider: 'Neural Networks Inc',
      status: 'in_progress',
      reward: 300,
      duration: '4h 30m',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'job-003',
      title: 'Object Detection - YOLO v8',
      provider: 'Computer Vision Pro',
      status: 'pending',
      reward: 200,
      duration: '1h 45m',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString()
    },
    {
      id: 'job-004',
      title: 'Sentiment Analysis - BERT',
      provider: 'NLP Solutions',
      status: 'completed',
      reward: 120,
      duration: '1h 20m',
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString()
    }
  ],
  topProviders: [
    {
      id: 'provider-001',
      name: 'AI Provider Alpha',
      reputation: 98,
      completedJobs: 156,
      totalEarnings: 23400,
      specialties: ['Computer Vision', 'NLP'],
      uptime: 99.8
    },
    {
      id: 'provider-002',
      name: 'Neural Networks Inc',
      reputation: 95,
      completedJobs: 142,
      totalEarnings: 19800,
      specialties: ['Text Generation', 'Translation'],
      uptime: 99.5
    },
    {
      id: 'provider-003',
      name: 'Computer Vision Pro',
      reputation: 92,
      completedJobs: 128,
      totalEarnings: 16700,
      specialties: ['Object Detection', 'Image Segmentation'],
      uptime: 99.2
    },
    {
      id: 'provider-004',
      name: 'NLP Solutions',
      reputation: 89,
      completedJobs: 98,
      totalEarnings: 12300,
      specialties: ['Sentiment Analysis', 'Text Classification'],
      uptime: 98.8
    }
  ],
  models: [
    {
      id: 'model-001',
      name: 'ResNet50 Image Classifier',
      description: 'High-performance image classification model trained on ImageNet',
      provider: 'AI Provider Alpha',
      price: 50,
      accuracy: 95.2,
      category: 'Computer Vision',
      downloads: 1247,
      rating: 4.8
    },
    {
      id: 'model-002',
      name: 'GPT-3 Fine-tuned Chatbot',
      description: 'Conversational AI model fine-tuned for customer support',
      provider: 'Neural Networks Inc',
      price: 75,
      accuracy: 92.1,
      category: 'Text Generation',
      downloads: 892,
      rating: 4.6
    },
    {
      id: 'model-003',
      name: 'YOLO v8 Object Detector',
      description: 'Real-time object detection with high precision',
      provider: 'Computer Vision Pro',
      price: 60,
      accuracy: 94.7,
      category: 'Object Detection',
      downloads: 1567,
      rating: 4.9
    },
    {
      id: 'model-004',
      name: 'BERT Sentiment Analyzer',
      description: 'Advanced sentiment analysis for social media monitoring',
      provider: 'NLP Solutions',
      price: 40,
      accuracy: 91.8,
      category: 'NLP',
      downloads: 734,
      rating: 4.5
    }
  ]
};

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'DuckInfra Backend API is running' });
});

app.get('/api/stats', (req, res) => {
  res.json(mockData.stats);
});

app.get('/api/jobs', (req, res) => {
  res.json(mockData.recentJobs);
});

app.get('/api/providers', (req, res) => {
  res.json(mockData.topProviders);
});

app.get('/api/models', (req, res) => {
  res.json(mockData.models);
});

app.get('/api/dashboard', (req, res) => {
  res.json({
    stats: mockData.stats,
    recentJobs: mockData.recentJobs.slice(0, 4),
    topProviders: mockData.topProviders.slice(0, 4),
    models: mockData.models.slice(0, 4)
  });
});

// Create new job
app.post('/api/jobs', (req, res) => {
  const { title, modelId, reward } = req.body;
  
  if (!title || !modelId || !reward) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newJob = {
    id: `job-${Date.now()}`,
    title,
    modelId,
    provider: 'Pending Assignment',
    status: 'pending',
    reward: parseInt(reward),
    duration: '0h 0m',
    timestamp: new Date().toISOString()
  };

  mockData.recentJobs.unshift(newJob);
  mockData.stats.totalJobs++;

  res.status(201).json(newJob);
});

// Update job status
app.patch('/api/jobs/:id', (req, res) => {
  const { id } = req.params;
  const { status, provider } = req.body;

  const job = mockData.recentJobs.find(j => j.id === id);
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  if (status) job.status = status;
  if (provider) job.provider = provider;

  res.json(job);
});

// Get provider details
app.get('/api/providers/:id', (req, res) => {
  const { id } = req.params;
  const provider = mockData.topProviders.find(p => p.id === id);
  
  if (!provider) {
    return res.status(404).json({ error: 'Provider not found' });
  }

  res.json(provider);
});

// Get model details
app.get('/api/models/:id', (req, res) => {
  const { id } = req.params;
  const model = mockData.models.find(m => m.id === id);
  
  if (!model) {
    return res.status(404).json({ error: 'Model not found' });
  }

  res.json(model);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 DuckInfra Backend API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📈 Dashboard data: http://localhost:${PORT}/api/dashboard`);
});


