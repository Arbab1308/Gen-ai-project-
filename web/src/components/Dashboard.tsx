import { useState, useEffect } from 'react';
import { BarChart3, Users, Palette, TrendingUp, Globe, Sparkles } from 'lucide-react';
import { apiService } from '../services/api';

interface DashboardProps {
  currentLanguage: string;
  onNavigateToTab?: (tab: string) => void;
  supportedLanguages?: any[];
}

const Dashboard: React.FC<DashboardProps> = ({ currentLanguage, onNavigateToTab, supportedLanguages = [] }) => {
  const [apiStatus, setApiStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const healthCheck = await apiService.healthCheck();
      setApiStatus(healthCheck);
      setRetryCount(0);
    } catch (error: any) {
      console.error('Failed to load dashboard data:', error);
      setError(error?.message || 'Failed to connect to API services. Please check your connection and try again.');
      setApiStatus({ status: 'Offline' });
    } finally {
      setIsLoading(false);
    }
  };

  const retryConnection = () => {
    setRetryCount(prev => prev + 1);
    loadDashboardData();
  };

  const features = [
    {
      title: 'AI Content Studio',
      description: 'Generate product descriptions, artisan biographies, and social media content',
      icon: Sparkles,
      color: 'text-purple-600 bg-purple-100',
      stats: 'Real-time AI Generation'
    },
    {
      title: 'Business Strategy',
      description: 'Marketplace planning, seller onboarding guides, and marketing calendars',
      icon: TrendingUp,
      color: 'text-green-600 bg-green-100',
      stats: '5 Marketplaces Supported'
    },
    {
      title: 'Multi-Language Support',
      description: 'Generate content in 10+ languages including English, Spanish, Hindi, Bengali, Tamil, and more',
      icon: Globe,
      color: 'text-blue-600 bg-blue-100',
      stats: `${supportedLanguages.length || 10} Languages Available`
    },
    {
      title: 'Artisan Profiles',
      description: 'Manage artisan information and showcase traditional crafts',
      icon: Users,
      color: 'text-orange-600 bg-orange-100',
      stats: 'Profile Management'
    }
  ];

  const supportedMarketplaces = [
    { name: 'Etsy', description: 'Handmade marketplace' },
    { name: 'Amazon Handmade', description: 'Amazon\'s craft section' },
    { name: 'Shopify', description: 'Own online store' },
    { name: 'Facebook/Instagram', description: 'Social commerce' },
    { name: 'Local Marketplaces', description: 'Regional platforms' }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-red-400 mt-0.5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h3 className="text-red-800 font-medium">Connection Error</h3>
              <p className="text-red-700 mt-1 text-sm">{error}</p>
              {retryCount < 3 && (
                <button 
                  onClick={retryConnection}
                  className="mt-3 bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors"
                >
                  Retry Connection {retryCount > 0 && `(${retryCount})`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Hero Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🏛️ Welcome to Village Marketplace
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Empowering traditional artisans with AI-powered storytelling and digital marketing tools.
          Preserve cultural heritage while building successful online businesses.
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className={`p-3 rounded-lg ${
              apiStatus?.status === 'OK' ? 'bg-green-100' : 
              apiStatus?.status === 'Offline' ? 'bg-red-100' : 'bg-gray-100'
            }`}>
              <BarChart3 className={`h-6 w-6 ${
                apiStatus?.status === 'OK' ? 'text-green-600' : 
                apiStatus?.status === 'Offline' ? 'text-red-600' : 'text-gray-600'
              }`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">API Status</p>
              <p className={`text-2xl font-bold ${
                apiStatus?.status === 'OK' ? 'text-green-600' : 
                apiStatus?.status === 'Offline' ? 'text-red-600' : 'text-gray-900'
              }`}>
                {apiStatus?.status || 'Checking...'}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Globe className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Current Language</p>
              <p className="text-2xl font-bold text-gray-900 capitalize">
                {currentLanguage}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Palette className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Service</p>
              <p className="text-2xl font-bold text-gray-900">Live</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Platform Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="card hover:shadow-xl transition-shadow">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg ${feature.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 mb-3">
                      {feature.description}
                    </p>
                    <span className="inline-block px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full font-medium">
                      {feature.stats}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Supported Marketplaces */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Supported Marketplaces</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {supportedMarketplaces.map((marketplace, index) => (
            <div key={index} className="bg-white p-4 rounded-lg border border-gray-200 hover:border-primary-300 transition-colors">
              <h3 className="font-semibold text-gray-900 mb-1">
                {marketplace.name}
              </h3>
              <p className="text-sm text-gray-600">
                {marketplace.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl p-8 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-primary-100 mb-6 max-w-2xl mx-auto">
            Explore our AI-powered tools to create compelling content, develop business strategies, 
            and connect with global markets while preserving your traditional craft heritage.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => onNavigateToTab?.('ai-studio')}
              className="bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
            >
              Try AI Content Studio
            </button>
            <button 
              onClick={() => onNavigateToTab?.('strategy')}
              className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-colors"
            >
              Explore Business Strategies
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;