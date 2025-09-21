import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { SearchQuery, SearchResult, SearchFilters, Product, Artisan, Story } from '../types';
import { searchAPI } from '../services/api';
import { useQuery } from '@tanstack/react-query';

// Search State Interface
interface SearchState {
  query: string;
  filters: SearchFilters;
  results: SearchResult | null;
  suggestions: string[];
  isSearching: boolean;
  error: string | null;
  recentSearches: string[];
  popularSearches: string[];
}

// Search Actions
type SearchAction =
  | { type: 'SET_QUERY'; payload: string }
  | { type: 'SET_FILTERS'; payload: SearchFilters }
  | { type: 'SEARCH_START' }
  | { type: 'SEARCH_SUCCESS'; payload: SearchResult }
  | { type: 'SEARCH_FAILURE'; payload: string }
  | { type: 'SET_SUGGESTIONS'; payload: string[] }
  | { type: 'ADD_RECENT_SEARCH'; payload: string }
  | { type: 'CLEAR_SEARCH' }
  | { type: 'CLEAR_ERROR' };

// Search Context Interface
interface SearchContextType extends SearchState {
  performSearch: (searchQuery?: SearchQuery) => Promise<void>;
  updateQuery: (query: string) => void;
  updateFilters: (filters: Partial<SearchFilters>) => void;
  clearFilters: () => void;
  getSuggestions: (query: string) => Promise<void>;
  clearSearch: () => void;
  clearError: () => void;
}

// Initial State
const initialState: SearchState = {
  query: '',
  filters: {},
  results: null,
  suggestions: [],
  isSearching: false,
  error: null,
  recentSearches: JSON.parse(localStorage.getItem('recentSearches') || '[]'),
  popularSearches: [
    'handmade jewelry',
    'wooden crafts',
    'ceramic pottery',
    'textile art',
    'leather goods',
    'metal sculptures',
  ],
};

// Search Reducer
function searchReducer(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case 'SET_QUERY':
      return {
        ...state,
        query: action.payload,
      };

    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      };

    case 'SEARCH_START':
      return {
        ...state,
        isSearching: true,
        error: null,
      };

    case 'SEARCH_SUCCESS':
      return {
        ...state,
        results: action.payload,
        isSearching: false,
        error: null,
      };

    case 'SEARCH_FAILURE':
      return {
        ...state,
        results: null,
        isSearching: false,
        error: action.payload,
      };

    case 'SET_SUGGESTIONS':
      return {
        ...state,
        suggestions: action.payload,
      };

    case 'ADD_RECENT_SEARCH':
      const newRecentSearches = [
        action.payload,
        ...state.recentSearches.filter(search => search !== action.payload),
      ].slice(0, 10); // Keep only 10 recent searches

      // Save to localStorage
      localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches));

      return {
        ...state,
        recentSearches: newRecentSearches,
      };

    case 'CLEAR_SEARCH':
      return {
        ...state,
        query: '',
        filters: {},
        results: null,
        suggestions: [],
        error: null,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
}

// Create Context
const SearchContext = createContext<SearchContextType | undefined>(undefined);

// Search Provider Component
export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(searchReducer, initialState);

  // Perform search function
  const performSearch = useCallback(async (searchQuery?: SearchQuery): Promise<void> => {
    try {
      dispatch({ type: 'SEARCH_START' });

      const query: SearchQuery = searchQuery || {
        text: state.query,
        filters: state.filters,
        type: 'all',
        limit: 20,
        offset: 0,
      };

      const results = await searchAPI.search(query);

      dispatch({ type: 'SEARCH_SUCCESS', payload: results });

      // Add to recent searches if it's a text search
      if (query.text && query.text.trim()) {
        dispatch({ type: 'ADD_RECENT_SEARCH', payload: query.text.trim() });
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Search failed. Please try again.';
      dispatch({ type: 'SEARCH_FAILURE', payload: errorMessage });
    }
  }, [state.query, state.filters]);

  // Update query function
  const updateQuery = useCallback((query: string): void => {
    dispatch({ type: 'SET_QUERY', payload: query });
  }, []);

  // Update filters function
  const updateFilters = useCallback((filters: Partial<SearchFilters>): void => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  // Clear filters function
  const clearFilters = useCallback((): void => {
    dispatch({ type: 'SET_FILTERS', payload: {} });
  }, []);

  // Get suggestions function
  const getSuggestions = useCallback(async (query: string): Promise<void> => {
    try {
      if (query.trim().length < 2) {
        dispatch({ type: 'SET_SUGGESTIONS', payload: [] });
        return;
      }

      const suggestions = await searchAPI.getSuggestions(query);
      dispatch({ type: 'SET_SUGGESTIONS', payload: suggestions });
    } catch (error) {
      // Silently fail for suggestions
      dispatch({ type: 'SET_SUGGESTIONS', payload: [] });
    }
  }, []);

  // Clear search function
  const clearSearch = useCallback((): void => {
    dispatch({ type: 'CLEAR_SEARCH' });
  }, []);

  // Clear error function
  const clearError = useCallback((): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const contextValue: SearchContextType = {
    ...state,
    performSearch,
    updateQuery,
    updateFilters,
    clearFilters,
    getSuggestions,
    clearSearch,
    clearError,
  };

  return (
    <SearchContext.Provider value={contextValue}>
      {children}
    </SearchContext.Provider>
  );
};

// Custom hook to use search context
export const useSearch = (): SearchContextType => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};

// Custom hooks for specific search functionality
export const useSearchSuggestions = (query: string) => {
  const { getSuggestions, suggestions } = useSearch();

  React.useEffect(() => {
    if (query) {
      const timeoutId = setTimeout(() => {
        getSuggestions(query);
      }, 300); // Debounce suggestions

      return () => clearTimeout(timeoutId);
    }
  }, [query, getSuggestions]);

  return suggestions;
};

// Hook for quick search functionality
export const useQuickSearch = () => {
  const { performSearch, updateQuery, clearSearch } = useSearch();

  const quickSearch = useCallback(async (searchTerm: string, filters?: SearchFilters) => {
    updateQuery(searchTerm);
    
    const searchQuery: SearchQuery = {
      text: searchTerm,
      filters: filters || {},
      type: 'all',
      limit: 20,
      offset: 0,
    };

    await performSearch(searchQuery);
  }, [performSearch, updateQuery]);

  return {
    quickSearch,
    clearSearch,
  };
};

// Hook for filtered search
export const useFilteredSearch = () => {
  const { performSearch, updateFilters, filters, query } = useSearch();

  const searchWithFilters = useCallback(async (newFilters: SearchFilters) => {
    updateFilters(newFilters);
    
    const searchQuery: SearchQuery = {
      text: query,
      filters: { ...filters, ...newFilters },
      type: 'all',
      limit: 20,
      offset: 0,
    };

    await performSearch(searchQuery);
  }, [performSearch, updateFilters, filters, query]);

  return {
    searchWithFilters,
    currentFilters: filters,
  };
};

// Hook for category-based search
export const useCategorySearch = () => {
  const { performSearch } = useSearch();

  const searchByCategory = useCallback(async (category: string, additionalFilters?: SearchFilters) => {
    const searchQuery: SearchQuery = {
      text: '',
      filters: {
        category,
        ...additionalFilters,
      },
      type: 'products',
      limit: 20,
      offset: 0,
    };

    await performSearch(searchQuery);
  }, [performSearch]);

  return { searchByCategory };
};

// Hook for artisan search
export const useArtisanSearch = () => {
  const { performSearch } = useSearch();

  const searchArtisans = useCallback(async (searchTerm: string, filters?: SearchFilters) => {
    const searchQuery: SearchQuery = {
      text: searchTerm,
      filters: filters || {},
      type: 'artisans',
      limit: 20,
      offset: 0,
    };

    await performSearch(searchQuery);
  }, [performSearch]);

  return { searchArtisans };
};

// Hook for pagination
export const useSearchPagination = () => {
  const { performSearch, query, filters, results } = useSearch();

  const loadMore = useCallback(async () => {
    if (!results || !results.pagination.hasMore) return;

    const searchQuery: SearchQuery = {
      text: query,
      filters: filters,
      type: 'all',
      limit: 20,
      offset: results.pagination.offset + results.pagination.limit,
    };

    const moreResults = await searchAPI.search(searchQuery);
    
    // Merge results
    const mergedResults: SearchResult = {
      ...moreResults,
      results: [...results.results, ...moreResults.results],
    };

    return mergedResults;
  }, [query, filters, results, performSearch]);

  return {
    loadMore,
    hasMore: results?.pagination.hasMore || false,
    isLoading: false, // You might want to track this separately
  };
};