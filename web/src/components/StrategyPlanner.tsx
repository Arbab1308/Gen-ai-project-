import { useState } from 'react';
import { TrendingUp, Target, BarChart3, Calendar, BookOpen } from 'lucide-react';
import { apiService, type ArtisanData, type AIGenerationOptions } from '../services/api';

interface StrategyPlannerProps {
  currentLanguage: string;
}

type StrategyType = 'marketplace-plan' | 'business-plan' | 'marketplace-comparison' | 'seller-guide' | 'marketing-calendar';

const StrategyPlanner: React.FC<StrategyPlannerProps> = ({ currentLanguage }) => {
  const [activeStrategy, setActiveStrategy] = useState<StrategyType>('marketplace-plan');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStrategy, setGeneratedStrategy] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleStrategyChange = (newStrategy: StrategyType) => {
    setActiveStrategy(newStrategy);
    // Clear messages when switching strategies
    setError(null);
    setSuccessMessage(null);
    // Optionally clear generated strategy to avoid confusion
    setGeneratedStrategy(null);
    // Keep basic form data but clear strategy-specific fields
    setFormData((prev: any) => ({
      artisanName: prev.artisanName || '',
      craft: prev.craft || '',
      experience: prev.experience || '',
      location: prev.location || '',
      // Clear strategy-specific fields
      targetMarketplace: '',
      timeframe: ''
    }));
    // Show brief feedback that strategy was changed
    const strategyName = strategyTypes.find(s => s.id === newStrategy)?.name;
    setSuccessMessage(`Switched to ${strategyName}. Form has been reset for the new strategy type.`);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const strategyTypes = [
    { id: 'marketplace-plan', name: 'Marketplace Plan', icon: Target, description: 'Create specific marketplace entry strategies' },
    { id: 'business-plan', name: 'Business Plan', icon: BarChart3, description: 'Develop comprehensive business plans' },
    { id: 'marketplace-comparison', name: 'Marketplace Comparison', icon: TrendingUp, description: 'Compare different selling platforms' },
    { id: 'seller-guide', name: 'Seller Guide', icon: BookOpen, description: 'Step-by-step onboarding guides' },
    { id: 'marketing-calendar', name: 'Marketing Calendar', icon: Calendar, description: 'Plan marketing activities' }
  ];

  const marketplaces = [
    'Etsy', 'Amazon Handmade', 'Shopify', 'Facebook Marketplace', 'Instagram Shopping', 'Local Markets'
  ];

  const validateForm = () => {
    if (!formData.artisanName || !formData.craft) {
      setError('Please provide both artisan/business name and craft specialization.');
      return false;
    }
    
    if ((activeStrategy === 'marketplace-plan' || activeStrategy === 'seller-guide') && !formData.targetMarketplace) {
      setError('Please select a target marketplace.');
      return false;
    }
    
    if (activeStrategy === 'marketing-calendar' && !formData.timeframe) {
      setError('Please select a timeframe for the marketing calendar.');
      return false;
    }
    
    setError(null);
    return true;
  };

  const generateStrategy = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsGenerating(true);
      setError(null);
      setSuccessMessage(null);
      
      const options: AIGenerationOptions = {
        language: currentLanguage,
        maxTokens: 800,  // Reduced for better performance
        temperature: 0.6
      };

      const artisanData: ArtisanData = {
        name: formData.artisanName || 'Artisan',
        craft: formData.craft || 'Traditional Craft',
        yearsOfExperience: parseInt(formData.experience) || 5,
        location: formData.location || 'India'
      };

      let result;
      switch (activeStrategy) {
        case 'marketplace-plan':
          result = await apiService.generateMarketplacePlan(artisanData, formData.targetMarketplace, options);
          break;
        case 'business-plan':
          result = await apiService.generateBusinessPlan(artisanData, options);
          break;
        case 'marketplace-comparison':
          result = await apiService.generateMarketplaceComparison(artisanData, options);
          break;
        case 'seller-guide':
          result = await apiService.generateSellerGuide(formData.targetMarketplace, artisanData, options);
          break;
        case 'marketing-calendar':
          result = await apiService.generateMarketingCalendar(artisanData, formData.timeframe, options);
          break;
      }
      
      if (result && result.success !== false) {
        setGeneratedStrategy(result);
        setSuccessMessage(`${strategyTypes.find(s => s.id === activeStrategy)?.name} generated successfully!`);
      } else {
        setError(result?.message || 'Failed to generate strategy. Please try again.');
      }
    } catch (error: any) {
      console.error('Failed to generate strategy:', error);
      setError(error?.message || 'An error occurred while generating strategy. Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderForm = () => {
    return (
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Artisan/Business Name"
          className="w-full p-3 border border-gray-300 rounded-lg"
          value={formData.artisanName || ''}
          onChange={(e) => setFormData({ ...formData, artisanName: e.target.value })}
        />
        <input
          type="text"
          placeholder="Craft Specialization"
          className="w-full p-3 border border-gray-300 rounded-lg"
          value={formData.craft || ''}
          onChange={(e) => setFormData({ ...formData, craft: e.target.value })}
        />
        <input
          type="number"
          placeholder="Years of Experience"
          className="w-full p-3 border border-gray-300 rounded-lg"
          value={formData.experience || ''}
          onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
        />
        <input
          type="text"
          placeholder="Location"
          className="w-full p-3 border border-gray-300 rounded-lg"
          value={formData.location || ''}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
        />
        
        {(activeStrategy === 'marketplace-plan' || activeStrategy === 'seller-guide') && (
          <select
            className="w-full p-3 border border-gray-300 rounded-lg"
            value={formData.targetMarketplace || ''}
            onChange={(e) => setFormData({ ...formData, targetMarketplace: e.target.value })}
          >
            <option value="">Select Target Marketplace</option>
            {marketplaces.map((marketplace) => (
              <option key={marketplace} value={marketplace}>{marketplace}</option>
            ))}
          </select>
        )}
        
        {activeStrategy === 'marketing-calendar' && (
          <select
            className="w-full p-3 border border-gray-300 rounded-lg"
            value={formData.timeframe || ''}
            onChange={(e) => setFormData({ ...formData, timeframe: e.target.value })}
          >
            <option value="">Select Timeframe</option>
            <option value="1month">1 Month</option>
            <option value="3months">3 Months</option>
            <option value="6months">6 Months</option>
            <option value="1year">1 Year</option>
          </select>
        )}
        
        {/* Error Message Display */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            <p className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </p>
          </div>
        )}
        
        {/* Success Message Display */}
        {successMessage && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            <p className="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {successMessage}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">📈 Business Strategy Planner</h2>
        <p className="text-xl text-gray-600 max-w-3xl">
          Develop comprehensive business strategies for your traditional craft business.
          Get marketplace-specific advice in {currentLanguage}.
        </p>
      </div>

      {/* Strategy Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {strategyTypes.map((strategy) => {
          const Icon = strategy.icon;
          return (
            <button
              key={strategy.id}
              onClick={() => handleStrategyChange(strategy.id as StrategyType)}
              className={`p-4 border-2 rounded-lg text-left transition-all ${
                activeStrategy === strategy.id
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <Icon className="h-6 w-6 text-primary-600" />
                <h3 className="font-semibold text-gray-900">{strategy.name}</h3>
              </div>
              <p className="text-sm text-gray-600">{strategy.description}</p>
            </button>
          );
        })}
      </div>

      {/* Strategy Generation Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Generate {strategyTypes.find(s => s.id === activeStrategy)?.name}
          </h3>
          
          {renderForm()}
          
          <button
            onClick={generateStrategy}
            disabled={isGenerating}
            className="btn-primary mt-4 w-full flex items-center justify-center space-x-2"
          >
            <TrendingUp className="h-5 w-5" />
            <span>
              {isGenerating ? 'Generating Strategy...' : 'Generate Strategy'}
            </span>
          </button>
        </div>

        {/* Generated Strategy */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Strategy</h3>
          
          {generatedStrategy ? (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="mb-3 flex items-center space-x-2">
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                  {currentLanguage}
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                  {strategyTypes.find(s => s.id === activeStrategy)?.name}
                </span>
              </div>
              <div className="text-gray-800 whitespace-pre-wrap text-sm">
                {generatedStrategy.data?.strategy || generatedStrategy.message || 'Strategy generated successfully!'}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Generated strategy will appear here</p>
              <p className="text-sm mt-2">Fill out the form and click generate to create a strategy</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
        <h3 className="text-xl font-bold mb-4">💡 Strategy Planning Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2">Market Research</h4>
            <p className="text-blue-100 text-sm">Understand your target market and customer preferences before entering any platform.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Cultural Authenticity</h4>
            <p className="text-blue-100 text-sm">Highlight the cultural significance and traditional methods of your craft.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Quality Photography</h4>
            <p className="text-blue-100 text-sm">Invest in high-quality product photos that showcase craftsmanship details.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Storytelling</h4>
            <p className="text-blue-100 text-sm">Share the story behind each piece and your journey as an artisan.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StrategyPlanner;
