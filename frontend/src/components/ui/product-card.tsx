"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  material: string;
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group relative bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-border/50">
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="icon" variant="secondary" className="rounded-full bg-white/80 hover:bg-white text-red-500">
              <Heart className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Link>
      
      <div className="p-4 space-y-2">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.category}</p>
            <Link href={`/product/${product.id}`}>
              <h3 className="font-serif text-lg font-medium group-hover:text-primary transition-colors line-clamp-1">
                {product.name}
              </h3>
            </Link>
          </div>
          <span className="font-semibold text-primary">
            ${product.price.toLocaleString()}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{product.material}</p>
      </div>
    </div>
  );
}
