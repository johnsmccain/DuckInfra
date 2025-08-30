'use client';

import { useState, useEffect } from 'react';
import { useAccount, useBalance } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { 
  Brain, 
  Cpu, 
  Database, 
  TrendingUp, 
  Users, 
  Zap,
  Play,
  Shield,
  Globe
} from 'lucide-react';
import { DashboardStats } from '@/components/dashboard-stats';
import { RecentJobs } from '@/components/recent-jobs';
import { TopProviders } from '@/components/top-providers';
import { ModelGallery } from '@/components/model-gallery';
import { QuickActions } from '@/components/quick-actions';

export default function HomePage() {
  const { address, isConnected } = useAccount();
  const { data: balance } = useBalance({
    address,
    token: process.env.NEXT_PUBLIC_DUCK_TOKEN_ADDRESS as `0x${string}`,
  });

  const [stats, setStats] = useState({
    totalProviders: 0,
    totalModels: 0,
    totalJobs: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        // In a real app, this would come from your API
        setStats({
          totalProviders: 42,
          totalModels: 156,
          totalJobs: 1234,
          totalRevenue: 45678,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-8 w-8 text-indigo-600" />
                <span className="text-xl font-bold text-gray-900">DuckInfra</span>
              </div>
              <span className="text-sm text-gray-500">Decentralized AI Infrastructure</span>
            </div>
            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Decentralized AI Infrastructure
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Join the future of AI with DuckInfra. Deploy models, provide compute, 
              and earn rewards in a decentralized, verifiable AI ecosystem.
            </p>
            <div className="flex justify-center space-x-4">
              <button className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors">
                <Play className="h-5 w-5 inline mr-2" />
                Get Started
              </button>
              <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard */}
      {isConnected && (
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* User Balance */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-medium text-gray-900">Your Balance</h2>
                  <p className="text-3xl font-bold text-indigo-600">
                    {balance ? `${Number(balance.formatted).toFixed(2)} DUCK` : '0.00 DUCK'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Connected as</p>
                  <p className="text-sm font-mono text-gray-900">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <DashboardStats stats={stats} />

            {/* Quick Actions */}
            <QuickActions />

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
              <RecentJobs />
              <TopProviders />
            </div>

            {/* Model Gallery */}
            <ModelGallery />
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose DuckInfra?
            </h2>
            <p className="text-lg text-gray-600">
              Built for the future of decentralized AI
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center mb-4">
                <Shield className="h-8 w-8 text-green-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">Verifiable Execution</h3>
              </div>
              <p className="text-gray-600">
                All AI inference results are cryptographically signed and verifiable, 
                ensuring trust and transparency.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center mb-4">
                <Globe className="h-8 w-8 text-blue-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">Federated Learning</h3>
              </div>
              <p className="text-gray-600">
                Train models collaboratively across multiple nodes while preserving 
                data privacy and security.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center mb-4">
                <Zap className="h-8 w-8 text-yellow-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">Economic Incentives</h3>
              </div>
              <p className="text-gray-600">
                Earn DUCK tokens by providing compute resources, publishing models, 
                and participating in the network.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center mb-4">
                <Cpu className="h-8 w-8 text-purple-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">Decentralized Compute</h3>
              </div>
              <p className="text-gray-600">
                Access a global network of compute providers for scalable, 
                cost-effective AI inference.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center mb-4">
                <Database className="h-8 w-8 text-red-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">IPFS Storage</h3>
              </div>
              <p className="text-gray-600">
                Models and data are stored on IPFS for decentralized, 
                censorship-resistant access.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center mb-4">
                <TrendingUp className="h-8 w-8 text-indigo-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900">Reputation System</h3>
              </div>
              <p className="text-gray-600">
                Built-in reputation and slashing mechanisms ensure high-quality 
                service and honest behavior.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Brain className="h-6 w-6 text-indigo-400" />
                <span className="text-lg font-bold">DuckInfra</span>
              </div>
              <p className="text-gray-400">
                Decentralized AI infrastructure for the future.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Models</a></li>
                <li><a href="#" className="hover:text-white">Providers</a></li>
                <li><a href="#" className="hover:text-white">Jobs</a></li>
                <li><a href="#" className="hover:text-white">Analytics</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Developers</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Documentation</a></li>
                <li><a href="#" className="hover:text-white">API Reference</a></li>
                <li><a href="#" className="hover:text-white">SDK</a></li>
                <li><a href="#" className="hover:text-white">Examples</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Community</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white">Discord</a></li>
                <li><a href="#" className="hover:text-white">Twitter</a></li>
                <li><a href="#" className="hover:text-white">GitHub</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 DuckInfra. Built for DuckChain x AWS Hackathon.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
