import { useState } from 'react';
import { Globe, Play } from 'lucide-react';
import { apiService, type Language } from '../services/api';

interface LanguageDemoProps {
  currentLanguage: string;
  onLanguageChange: (language: string) => void;
  supportedLanguages: Language[];
}

const LanguageDemo: React.FC<LanguageDemoProps> = ({ 
  currentLanguage, 
  onLanguageChange, 
  supportedLanguages 
}) => {
  const [demoContent, setDemoContent] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDemoLanguage, setSelectedDemoLanguage] = useState(currentLanguage);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLanguageChange = (languageKey: string) => {
    onLanguageChange(languageKey);
    const languageName = supportedLanguages.find(l => l.key === languageKey)?.name;
    setSuccessMessage(`Global language switched to ${languageName}!`);
    setError(null);
    // Clear success message after 3 seconds
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const generateLanguageDemo = async () => {
    try {
      setIsGenerating(true);
      setError(null);
      setSuccessMessage(null);
      
      const demo = await apiService.getLanguageDemo(selectedDemoLanguage);
      
      if (demo && demo.success !== false) {
        setDemoContent(demo);
        const languageName = supportedLanguages.find(l => l.key === selectedDemoLanguage)?.name;
        setSuccessMessage(`Language demo generated successfully in ${languageName}!`);
      } else {
        setError(demo?.message || 'Failed to generate language demo. Please try again.');
      }
    } catch (error: any) {
      console.error('Failed to generate language demo:', error);
      setError(error?.message || 'An error occurred while generating the language demo. Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">🌍 Multi-Language AI Demo</h2>
        <p className="text-xl text-gray-600 max-w-3xl">
          Experience AI content generation in multiple languages. Test how our system creates 
          culturally appropriate content for traditional artisans in their native languages.
        </p>
      </div>

      {/* Language Selection */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Language for Demo</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {supportedLanguages.map((language) => (
              <button
                key={language.key}
                onClick={() => setSelectedDemoLanguage(language.key)}
                className={`p-4 border-2 rounded-lg text-left transition-all ${
                  selectedDemoLanguage === language.key
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-primary-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Globe className="h-6 w-6 text-primary-600" />
                  <div>
                    <p className="font-semibold text-gray-900">{language.name}</p>
                    <p className="text-sm text-gray-600">Code: {language.code}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          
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
          
          <button
            onClick={generateLanguageDemo}
            disabled={isGenerating}
            className="btn-primary flex items-center space-x-2"
          >
            <Play className="h-5 w-5" />
            <span>
              {isGenerating ? 'Generating...' : `Generate Demo in ${supportedLanguages.find(l => l.key === selectedDemoLanguage)?.name}`}
            </span>
          </button>
        </div>
      </div>

      {/* Demo Results */}
      {demoContent && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-xl p-6 text-white">
            <h3 className="text-xl font-bold mb-2">{demoContent.message}</h3>
            <p className="text-primary-100">{demoContent.subtitle}</p>
            <div className="mt-4 flex items-center space-x-4">
              <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-medium">
                Language: {demoContent.language?.name}
              </span>
              <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm font-medium">
                Generated: {new Date(demoContent.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="card">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Generated Content</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-800 whitespace-pre-wrap">
                  {demoContent.demo.productDescription || 'Content loading...'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Language Switch */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Global Language Settings</h3>
        <div className="flex flex-wrap gap-3">
          {supportedLanguages.map((language) => (
            <button
              key={language.key}
              onClick={() => handleLanguageChange(language.key)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentLanguage === language.key
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {language.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LanguageDemo;