import { useState } from 'react';
import { Sparkles, FileText, User, Share2, Mail, Scroll, Search } from 'lucide-react';
import { apiService, type ProductData, type ArtisanData, type AIGenerationOptions } from '../services/api';

interface AIContentStudioProps {
  currentLanguage: string;
}

type ContentType = 'product-description' | 'artisan-bio' | 'social-media' | 'marketing-copy' | 'craft-story' | 'seo-content';

const AIContentStudio: React.FC<AIContentStudioProps> = ({ currentLanguage }) => {
  const [activeContentType, setActiveContentType] = useState<ContentType>('product-description');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const contentTypes = [
    { id: 'product-description', name: 'Product Description', icon: FileText, description: 'Create compelling product descriptions' },
    { id: 'artisan-bio', name: 'Artisan Biography', icon: User, description: 'Generate professional artisan profiles' },
    { id: 'social-media', name: 'Social Media', icon: Share2, description: 'Create social media posts' },
    { id: 'marketing-copy', name: 'Marketing Copy', icon: Mail, description: 'Generate marketing materials' },
    { id: 'craft-story', name: 'Craft Story', icon: Scroll, description: 'Tell the story of your craft' },
    { id: 'seo-content', name: 'SEO Content', icon: Search, description: 'Optimize content for search' }
  ];

  const validateForm = () => {
    switch (activeContentType) {
      case 'product-description':
        if (!formData.name || !formData.craftType) {
          setError('Please provide both product name and craft type.');
          return false;
        }
        break;
      case 'artisan-bio':
        if (!formData.name || !formData.craft) {
          setError('Please provide both artisan name and craft specialization.');
          return false;
        }
        break;
      default:
        if (!formData.content && !formData.name) {
          setError('Please provide some content details.');
          return false;
        }
    }
    setError(null);
    return true;
  };

  const generateContent = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsGenerating(true);
      setError(null);
      setSuccessMessage(null);
      
      const options: AIGenerationOptions = {
        language: currentLanguage,
        maxTokens: 500,
        temperature: 0.7
      };

      let result;
      switch (activeContentType) {
        case 'product-description':
          result = await apiService.generateProductDescription(formData as ProductData, options);
          break;
        case 'artisan-bio':
          result = await apiService.generateArtisanBio(formData as ArtisanData, options);
          break;
        case 'social-media':
          result = await apiService.generateSocialMedia(formData as ProductData, formData.platform || 'instagram', options);
          break;
        case 'marketing-copy':
          result = await apiService.generateMarketingCopy(formData as ProductData, formData.copyType || 'email', options);
          break;
        case 'craft-story':
          result = await apiService.generateCraftStory(formData, options);
          break;
        case 'seo-content':
          result = await apiService.generateSEOContent(formData as ProductData, options);
          break;
      }
      
      if (result && result.success !== false) {
        setGeneratedContent(result);
        setSuccessMessage(`${contentTypes.find(t => t.id === activeContentType)?.name} generated successfully!`);
      } else {
        setError(result?.message || 'Failed to generate content. Please try again.');
      }
    } catch (error: any) {
      console.error('Failed to generate content:', error);
      setError(error?.message || 'An error occurred while generating content. Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderForm = () => {
    switch (activeContentType) {
      case 'product-description':
        return (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Product name"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="Craft type"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.craftType || ''}
              onChange={(e) => setFormData({ ...formData, craftType: e.target.value })}
            />
            <input
              type="text"
              placeholder="Materials used"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.materials || ''}
              onChange={(e) => setFormData({ ...formData, materials: e.target.value.split(',') })}
            />
            <input
              type="text"
              placeholder="Region"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.region || ''}
              onChange={(e) => setFormData({ ...formData, region: e.target.value })}
            />
          </div>
        );
      case 'artisan-bio':
        return (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Artisan name"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <input
              type="text"
              placeholder="Craft specialization"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.craft || ''}
              onChange={(e) => setFormData({ ...formData, craft: e.target.value })}
            />
            <input
              type="number"
              placeholder="Years of experience"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.yearsOfExperience || ''}
              onChange={(e) => setFormData({ ...formData, yearsOfExperience: parseInt(e.target.value) })}
            />
            <input
              type="text"
              placeholder="Location"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.location || ''}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>
        );
      default:
        return (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter details for content generation"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.content || ''}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            />
          </div>
        );
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">✨ AI Content Studio</h2>
        <p className="text-xl text-gray-600 max-w-3xl">
          Generate compelling, culturally-appropriate content for your traditional crafts using AI.
          Create content in {currentLanguage} with authentic cultural context.
        </p>
      </div>

      {/* Content Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contentTypes.map((type) => {
          const Icon = type.icon;
          return (
            <button
              key={type.id}
              onClick={() => {
                setActiveContentType(type.id as ContentType);
                setFormData({});
                setError(null);
                setSuccessMessage(null);
                setGeneratedContent(null);
              }}
              className={`p-4 border-2 rounded-lg text-left transition-all ${
                activeContentType === type.id
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <Icon className="h-6 w-6 text-primary-600" />
                <h3 className="font-semibold text-gray-900">{type.name}</h3>
              </div>
              <p className="text-sm text-gray-600">{type.description}</p>
            </button>
          );
        })}
      </div>

      {/* Content Generation Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Generate {contentTypes.find(t => t.id === activeContentType)?.name}
          </h3>
          
          {renderForm()}
          
          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <div className="text-red-400">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="ml-3 text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <div className="text-green-400">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="ml-3 text-sm text-green-700">{successMessage}</p>
              </div>
            </div>
          )}
          
          <button
            onClick={generateContent}
            disabled={isGenerating}
            className="btn-primary mt-4 w-full flex items-center justify-center space-x-2"
          >
            <Sparkles className="h-5 w-5" />
            <span>
              {isGenerating ? 'Generating...' : 'Generate Content'}
            </span>
          </button>
        </div>

        {/* Generated Content */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Content</h3>
          
          {generatedContent ? (
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="mb-3 flex items-center space-x-2">
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                  {currentLanguage}
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                  {contentTypes.find(t => t.id === activeContentType)?.name}
                </span>
              </div>
              <div className="text-gray-800 whitespace-pre-wrap">
                {generatedContent.data?.content || generatedContent.message || 'Content generated successfully!'}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-8 text-center text-gray-500">
              <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Generated content will appear here</p>
              <p className="text-sm mt-2">Fill out the form and click generate to create content</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIContentStudio;
