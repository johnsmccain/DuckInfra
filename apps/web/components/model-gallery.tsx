'use client';

import { Brain, Download, Eye, Star } from 'lucide-react';

export function ModelGallery() {
  const models = [
    {
      id: '1',
      name: 'Image Classification Model',
      description: 'High-accuracy image classification for various datasets',
      framework: 'PyTorch',
      accuracy: '95.2%',
      price: '100 DUCK',
      downloads: 234,
      rating: 4.8,
    },
    {
      id: '2',
      name: 'Text Generation Model',
      description: 'Advanced language model for text generation tasks',
      framework: 'TensorFlow',
      accuracy: '92.1%',
      price: '150 DUCK',
      downloads: 189,
      rating: 4.6,
    },
    {
      id: '3',
      name: 'Speech Recognition Model',
      description: 'Real-time speech-to-text conversion model',
      framework: 'ONNX',
      accuracy: '89.7%',
      price: '80 DUCK',
      downloads: 156,
      rating: 4.4,
    },
  ];

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Model Gallery</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model) => (
          <div key={model.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <Brain className="h-8 w-8 text-indigo-600 mr-3" />
              <div>
                <h3 className="font-medium text-gray-900">{model.name}</h3>
                <p className="text-sm text-gray-600">{model.framework}</p>
              </div>
            </div>
            <p className="text-gray-600 mb-4">{model.description}</p>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Accuracy:</span>
                <span className="font-medium text-green-600">{model.accuracy}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm font-medium">{model.rating}</span>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-bold text-indigo-600">{model.price}</span>
              <span className="text-sm text-gray-600">{model.downloads} downloads</span>
            </div>
            <div className="flex space-x-2">
              <button className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center">
                <Eye className="h-4 w-4 mr-2" />
                View
              </button>
              <button className="flex-1 border border-indigo-600 text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors flex items-center justify-center">
                <Download className="h-4 w-4 mr-2" />
                Purchase
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
