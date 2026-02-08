"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSearch } from "@/lib/search-context";

export function SearchBar() {
  const { performSearch, isSearching } = useSearch();
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    await performSearch(query, 'text');
    router.push('/results');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto flex items-center gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
        <Input 
          disabled={isSearching}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe the jewelry you're looking for..." 
          className="pl-10 pr-4 h-12 text-lg rounded-full border-primary/20 focus-visible:ring-primary shadow-sm hover:shadow-md transition-shadow"
        />
      </div>
      <Button 
        size="lg" 
        onClick={handleSearch}
        disabled={isSearching}
        className="rounded-full px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
      >
        {isSearching ? "Searching..." : "Search"}
      </Button>
    </div>
  );
}
