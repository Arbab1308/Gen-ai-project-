import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, TrendingUp, Sparkles } from 'lucide-react';
import { useSearch, useSearchSuggestions } from '../contexts/SearchContext';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  showFilters?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Search for handcrafted treasures...',
  className = '',
  onFocus,
  onBlur,
  showFilters = false,
}) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  const { recentSearches, popularSearches } = useSearch();
  const suggestions = useSearchSuggestions(query);

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(value.length > 0 || isFocused);
  };

  const handleInputFocus = () => {
    setIsFocused(true);
    setShowSuggestions(true);
    onFocus?.();
  };

  const handleInputBlur = () => {
    setIsFocused(false);
    // Delay hiding suggestions to allow clicking on them
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
    onBlur?.();
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    onSearch(suggestion);
    setShowSuggestions(false);
    inputRef.current?.blur();
  };

  const clearQuery = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const displaySuggestions = query.length > 0 ? suggestions : [];
  const displayRecent = query.length === 0 ? recentSearches.slice(0, 5) : [];
  const displayPopular = query.length === 0 ? popularSearches.slice(0, 4) : [];

  return (
    <div className={`relative ${className}`}>
      {/* Search Input */}
      <form onSubmit={handleSubmit} className=\"relative\">
        <div className={`relative flex items-center bg-white border-2 rounded-xl transition-all duration-200 ${\n          isFocused\n            ? 'border-village-300 shadow-lg ring-4 ring-village-100'\n            : 'border-gray-200 hover:border-gray-300'\n        }`}>\n          <Search className=\"absolute left-4 w-5 h-5 text-gray-400\" />\n          \n          <input\n            ref={inputRef}\n            type=\"text\"\n            value={query}\n            onChange={handleInputChange}\n            onFocus={handleInputFocus}\n            onBlur={handleInputBlur}\n            placeholder={placeholder}\n            className=\"w-full pl-12 pr-12 py-3 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none font-medium\"\n          />\n          \n          {query && (\n            <button\n              type=\"button\"\n              onClick={clearQuery}\n              className=\"absolute right-4 p-1 text-gray-400 hover:text-gray-600 transition-colors\"\n            >\n              <X className=\"w-4 h-4\" />\n            </button>\n          )}\n        </div>\n      </form>\n\n      {/* Search Suggestions */}\n      <AnimatePresence>\n        {showSuggestions && (\n          <motion.div\n            ref={suggestionsRef}\n            initial={{ opacity: 0, y: -10, scale: 0.95 }}\n            animate={{ opacity: 1, y: 0, scale: 1 }}\n            exit={{ opacity: 0, y: -10, scale: 0.95 }}\n            transition={{ duration: 0.2, ease: 'easeOut' }}\n            className=\"absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 py-3 z-50 max-h-80 overflow-y-auto\"\n          >\n            {/* AI Suggestions */}\n            {displaySuggestions.length > 0 && (\n              <div className=\"mb-4\">\n                <div className=\"flex items-center px-4 mb-2\">\n                  <Sparkles className=\"w-4 h-4 text-village-500 mr-2\" />\n                  <span className=\"text-sm font-semibold text-gray-700\">AI Suggestions</span>\n                </div>\n                <div className=\"space-y-1\">\n                  {displaySuggestions.slice(0, 6).map((suggestion, index) => (\n                    <button\n                      key={index}\n                      onClick={() => handleSuggestionClick(suggestion)}\n                      className=\"w-full text-left px-4 py-2 text-gray-700 hover:bg-village-50 hover:text-village-700 transition-colors flex items-center\"\n                    >\n                      <Search className=\"w-4 h-4 text-gray-400 mr-3 flex-shrink-0\" />\n                      <span className=\"truncate\">{suggestion}</span>\n                    </button>\n                  ))}\n                </div>\n              </div>\n            )}\n\n            {/* Recent Searches */}\n            {displayRecent.length > 0 && (\n              <div className=\"mb-4\">\n                <div className=\"flex items-center px-4 mb-2\">\n                  <Clock className=\"w-4 h-4 text-gray-400 mr-2\" />\n                  <span className=\"text-sm font-semibold text-gray-700\">Recent Searches</span>\n                </div>\n                <div className=\"space-y-1\">\n                  {displayRecent.map((search, index) => (\n                    <button\n                      key={index}\n                      onClick={() => handleSuggestionClick(search)}\n                      className=\"w-full text-left px-4 py-2 text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-colors flex items-center\"\n                    >\n                      <Clock className=\"w-4 h-4 text-gray-400 mr-3 flex-shrink-0\" />\n                      <span className=\"truncate\">{search}</span>\n                    </button>\n                  ))}\n                </div>\n              </div>\n            )}\n\n            {/* Popular Searches */}\n            {displayPopular.length > 0 && (\n              <div>\n                <div className=\"flex items-center px-4 mb-2\">\n                  <TrendingUp className=\"w-4 h-4 text-craft-500 mr-2\" />\n                  <span className=\"text-sm font-semibold text-gray-700\">Trending</span>\n                </div>\n                <div className=\"space-y-1\">\n                  {displayPopular.map((search, index) => (\n                    <button\n                      key={index}\n                      onClick={() => handleSuggestionClick(search)}\n                      className=\"w-full text-left px-4 py-2 text-gray-600 hover:bg-craft-50 hover:text-craft-700 transition-colors flex items-center\"\n                    >\n                      <TrendingUp className=\"w-4 h-4 text-craft-500 mr-3 flex-shrink-0\" />\n                      <span className=\"truncate capitalize\">{search}</span>\n                    </button>\n                  ))}\n                </div>\n              </div>\n            )}\n\n            {/* Quick Search Tips */}\n            {query.length === 0 && (\n              <div className=\"border-t border-gray-100 mt-4 pt-4\">\n                <div className=\"px-4\">\n                  <p className=\"text-xs text-gray-500 mb-2\">💡 Search Tips:</p>\n                  <div className=\"space-y-1 text-xs text-gray-400\">\n                    <p>• Try \"handmade jewelry\" or \"wooden crafts\"</p>\n                    <p>• Search by material: \"ceramic pottery\"</p>\n                    <p>• Find artisans: \"textile artisan\"</p>\n                  </div>\n                </div>\n              </div>\n            )}\n\n            {/* No results */}\n            {query.length > 2 && displaySuggestions.length === 0 && (\n              <div className=\"px-4 py-8 text-center\">\n                <div className=\"text-gray-400 mb-2\">\n                  <Search className=\"w-8 h-8 mx-auto mb-2\" />\n                </div>\n                <p className=\"text-gray-500 text-sm\">No suggestions found</p>\n                <p className=\"text-xs text-gray-400 mt-1\">\n                  Try different keywords or browse our categories\n                </p>\n              </div>\n            )}\n          </motion.div>\n        )}\n      </AnimatePresence>\n\n      {/* Search Filters Toggle */}\n      {showFilters && (\n        <motion.button\n          whileHover={{ scale: 1.05 }}\n          whileTap={{ scale: 0.95 }}\n          className=\"absolute right-2 top-2 bottom-2 px-3 bg-village-100 text-village-600 rounded-lg text-sm font-medium hover:bg-village-200 transition-colors\"\n        >\n          Filters\n        </motion.button>\n      )}\n    </div>\n  );\n};\n\nexport default SearchBar;"