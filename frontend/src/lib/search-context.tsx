"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

type SearchResult = {
  id: string;
  name: string;
  price: number;
  category: string;
  material: string;
  image: string;
  score: number;
  [key: string]: any;
};

interface SearchContextType {
  results: SearchResult[];
  setResults: (results: SearchResult[]) => void;
  isSearching: boolean;
  setIsSearching: (isSearching: boolean) => void;
  performSearch: (query: string | File, mode: 'text' | 'image' | 'sketch' | 'handwriting') => Promise<void>;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const performSearch = async (query: string | File, mode: 'text' | 'image' | 'sketch' | 'handwriting') => {
    setIsSearching(true);
    setResults([]);
    try {
      const formData = new FormData();
      formData.append('mode', mode);
      
      if (typeof query === 'string') {
        formData.append('query', query);
      } else {
        formData.append('file', query);
      }

      const response = await fetch('/api/search', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setResults(data.results);
      } else {
        console.error('Search failed');
        // Handle error (toast, alert, etc.)
      }
    } catch (error) {
      console.error('Error performing search:', error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <SearchContext.Provider value={{ results, setResults, isSearching, setIsSearching, performSearch }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
}
