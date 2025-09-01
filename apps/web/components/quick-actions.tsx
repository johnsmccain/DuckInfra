'use client';

import { Plus, Upload, Play, Settings } from 'lucide-react';

export function QuickActions() {
  const actions = [
    {
      name: 'Register Provider',
      description: 'Stake DUCK tokens and register as a compute provider',
      icon: Plus,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      name: 'Publish Model',
      description: 'Upload and publish your AI model to the registry',
      icon: Upload,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      name: 'Create Job',
      description: 'Create a new inference job and pay in DUCK tokens',
      icon: Play,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      name: 'View Analytics',
      description: 'Monitor your performance and earnings',
      icon: Settings,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-8">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => (
          <button
            key={action.name}
            className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-colors text-left"
          >
            <div className="flex items-center mb-2">
              <div className={`p-2 rounded-lg ${action.bgColor} mr-3`}>
                <action.icon className={`h-5 w-5 ${action.color}`} />
              </div>
              <h3 className="font-medium text-gray-900">{action.name}</h3>
            </div>
            <p className="text-sm text-gray-600">{action.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
