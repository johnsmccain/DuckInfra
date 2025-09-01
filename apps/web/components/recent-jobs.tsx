'use client';

import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export function RecentJobs() {
  const jobs = [
    {
      id: '1',
      model: 'Image Classification Model',
      provider: 'Provider #123',
      status: 'completed',
      payment: '50 DUCK',
      timestamp: '2 hours ago',
    },
    {
      id: '2',
      model: 'Text Generation Model',
      provider: 'Provider #456',
      status: 'processing',
      payment: '75 DUCK',
      timestamp: '4 hours ago',
    },
    {
      id: '3',
      model: 'Speech Recognition Model',
      provider: 'Provider #789',
      status: 'failed',
      payment: '30 DUCK',
      timestamp: '6 hours ago',
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50';
      case 'processing':
        return 'text-yellow-600 bg-yellow-50';
      case 'failed':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Jobs</h2>
      <div className="space-y-4">
        {jobs.map((job) => (
          <div key={job.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center space-x-3">
              {getStatusIcon(job.status)}
              <div>
                <p className="font-medium text-gray-900">{job.model}</p>
                <p className="text-sm text-gray-600">Provider: {job.provider}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-medium text-gray-900">{job.payment}</p>
              <p className="text-sm text-gray-600">{job.timestamp}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
