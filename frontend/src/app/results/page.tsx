"use client";

import { ProductCard } from "@/components/ui/product-card";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, PackageOpen } from "lucide-react";
import { useSearch } from "@/lib/search-context";

export default function ResultsPage() {
  const { results, isSearching } = useSearch();

  // If search was performed but no results
  if (!isSearching && results.length === 0) {
      // Potentially show mock data if initial load? 
      // Or show empty state. 
      // For now, let's show an empty state to confirm the behavior.
      return (
        <main className="min-h-screen pt-24 px-4 md:px-8 bg-background flex flex-col items-center justify-center space-y-4">
            <PackageOpen className="w-16 h-16 text-muted-foreground" />
            <h1 className="text-2xl font-bold">No results found</h1>
            <p className="text-muted-foreground">Try a different search query or upload a new image.</p>
             <Button variant="outline" onClick={() => window.history.back()}>
                Go Back
             </Button>
        </main>
      )
  }

  return (
    <main className="min-h-screen pt-24 px-4 md:px-8 bg-background">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-border/50 pb-6">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-serif font-bold">Search Results</h1>
            <p className="text-muted-foreground">Found {results.length} exquisite pieces</p>
          </div>
          
          <div className="flex gap-2">
             <Button variant="outline" className="gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                Filters
             </Button>
             <select className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
               <option>Sort by: Recommended</option>
               <option>Price: Low to High</option>
               <option>Price: High to Low</option>
               <option>Newest Arrivals</option>
             </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </main>
  );
}
