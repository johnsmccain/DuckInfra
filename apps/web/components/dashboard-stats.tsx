'use client';

import { Users, Brain, Database, TrendingUp } from 'lucide-react';

interface StatsProps {
  stats: {
    totalProviders: number;
    totalModels: number;
    totalJobs: number;
    totalRevenue: number;
  };
}

export function DashboardStats({ stats }: StatsProps) {
  const statItems = [
    {
      name: 'Total Providers',
      value: stats.totalProviders,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      name: 'Total Models',
      value: stats.totalModels,
      icon: Brain,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      name: 'Total Jobs',
      value: stats.totalJobs,
      icon: Database,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      name: 'Total Revenue',
      value: `${stats.totalRevenue} DUCK`,
      icon: TrendingUp,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statItems.map((item) => (
        <div key={item.name} className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className={`p-2 rounded-lg ${item.bgColor}`}>
              <item.icon className={`h-6 w-6 ${item.color}`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">{item.name}</p>
              <p className="text-2xl font-bold text-gray-900">{item.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
