import { useState, useEffect } from 'react';
import { Globe, Palette, TrendingUp, Users, Sparkles } from 'lucide-react';
import { apiService, type Language } from './services/api';
import AIContentStudio from './components/AIContentStudio';
import StrategyPlanner from './components/StrategyPlanner';
import LanguageDemo from './components/LanguageDemo';
import Dashboard from './components/Dashboard';

type TabType = 'dashboard' | 'ai-studio' | 'strategy' | 'language';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [currentLanguage, setCurrentLanguage] = useState('english');
  const [supportedLanguages, setSupportedLanguages] = useState<Language[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setIsLoading(true);
      
      // Test backend connection
      await apiService.healthCheck();
      setConnectionStatus('connected');
      
      // Load supported languages
      const languages = await apiService.getSupportedLanguages();
      setSupportedLanguages(languages);
      
    } catch (error) {
      console.error('Failed to initialize app:', error);
      setConnectionStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLanguageChange = (languageKey: string) => {
    setCurrentLanguage(languageKey);
  };

  const tabs = [
    { id: 'dashboard' as TabType, name: 'Dashboard', icon: Users, description: 'Overview & Statistics' },
    { id: 'ai-studio' as TabType, name: 'AI Content Studio', icon: Sparkles, description: 'Generate AI Content' },
    { id: 'strategy' as TabType, name: 'Business Strategy', icon: TrendingUp, description: 'Marketplace Planning' },
    { id: 'language' as TabType, name: 'Multi-Language', icon: Globe, description: 'Language Testing' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Loading Village Marketplace</h2>
          <p className="text-gray-600">Connecting to backend services...</p>
        </div>
      </div>
    );
  }

  if (connectionStatus === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center">
        <div className="text-center p-8 bg-white rounded-xl shadow-lg max-w-md">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">Cannot connect to the backend server. Please make sure:</p>
          <ul className="text-left text-sm text-gray-600 mb-6">
            <li>• Backend server is running on localhost:3001</li>
            <li>• MongoDB is running</li>
            <li>• OpenRouter API key is configured</li>
          </ul>
          <button 
            onClick={initializeApp}
            className="btn-primary"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Palette className="h-8 w-8 text-primary-600" />
                <h1 className="text-2xl font-bold text-gray-900">Village Marketplace</h1>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                🟢 Connected
              </span>
            </div>
            
            {/* Language Switcher */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Globe className="h-5 w-5 text-gray-600" />
                <select 
                  value={currentLanguage} 
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {supportedLanguages.map((lang) => (
                    <option key={lang.key} value={lang.key}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-3 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <Dashboard currentLanguage={currentLanguage} onNavigateToTab={setActiveTab} supportedLanguages={supportedLanguages} />}
        {activeTab === 'ai-studio' && <AIContentStudio currentLanguage={currentLanguage} />}
        {activeTab === 'strategy' && <StrategyPlanner currentLanguage={currentLanguage} />}
        {activeTab === 'language' && <LanguageDemo currentLanguage={currentLanguage} onLanguageChange={handleLanguageChange} supportedLanguages={supportedLanguages} />}
      </main>
    </div>
  );
}

export default App;
