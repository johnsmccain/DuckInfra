'use client';

import { Star, TrendingUp, Shield } from 'lucide-react';

export function TopProviders() {
  const providers = [
    {
      id: '1',
      name: 'Provider #123',
      reputation: 98,
      jobsCompleted: 156,
      totalEarnings: '2,450 DUCK',
      uptime: '99.8%',
    },
    {
      id: '2',
      name: 'Provider #456',
      reputation: 95,
      jobsCompleted: 142,
      totalEarnings: '2,100 DUCK',
      uptime: '99.5%',
    },
    {
      id: '3',
      name: 'Provider #789',
      reputation: 92,
      jobsCompleted: 128,
      totalEarnings: '1,850 DUCK',
      uptime: '99.2%',
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Top Providers</h2>
      <div className="space-y-4">
        {providers.map((provider, index) => (
          <div key={provider.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm font-medium text-gray-900">{provider.reputation}</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">{provider.name}</p>
                <p className="text-sm text-gray-600">{provider.jobsCompleted} jobs completed</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-medium text-gray-900">{provider.totalEarnings}</p>
              <p className="text-sm text-gray-600">{provider.uptime} uptime</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
