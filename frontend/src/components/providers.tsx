"use client";

import { SearchProvider } from "@/lib/search-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SearchProvider>
      {children}
    </SearchProvider>
  );
}
