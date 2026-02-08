"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Camera, ShoppingBag, Sparkles, ArrowLeft, Loader2 } from "lucide-react";

interface ProductData {
  id: string;
  name: string;
  price: number;
  category: string;
  material: string;
  image: string;
  score?: number;
}

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  
  const [product, setProduct] = useState<ProductData | null>(null);
  const [similar, setSimilar] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) return;
      
      try {
        setLoading(true);
        // Fetch all inventory items
        const response = await fetch('/api/inventory');
        if (!response.ok) throw new Error('Failed to fetch');
        
        const items: ProductData[] = await response.json();
        
        // Find the specific product
        const found = items.find(item => item.id === productId);
        if (found) {
          setProduct(found);
          
          // Get similar items (same category, different ID)
          const similarItems = items
            .filter(item => 
              item.id !== productId && 
              item.category === found.category
            )
            .slice(0, 3);
          setSimilar(similarItems);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  if (loading) {
    return (
      <main className="min-h-screen pt-24 pb-12 px-4 md:px-8 bg-background">
        <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading product details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen pt-24 pb-12 px-4 md:px-8 bg-background">
        <div className="max-w-7xl mx-auto">
          <Link href="/results" className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Results
          </Link>
          <div className="text-center py-20">
            <h2 className="text-2xl font-serif font-bold mb-4">Product Not Found</h2>
            <p className="text-muted-foreground mb-8">The item you're looking for doesn't exist.</p>
            <Link href="/discover">
              <Button>Search Again</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const specs = [
    { label: "Material", value: product.material },
    { label: "Category", value: product.category },
    { label: "Item ID", value: product.id.slice(0, 8) },
    { label: "Availability", value: "In Stock" },
  ];

  return (
    <main className="min-h-screen pt-24 pb-12 px-4 md:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <Link href="/results" className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Results
        </Link>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted shadow-lg">
               <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden border border-border cursor-pointer hover:border-primary">
                  <Image
                    src={product.image}
                    alt="Thumbnail"
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Details Section */}
          <div className="space-y-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                 <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
                   {product.material}
                 </span>
                 {product.score && (
                   <span className="flex items-center text-xs text-muted-foreground">
                     <Sparkles className="w-3 h-3 mr-1 text-yellow-500" />
                     AI Match: {Math.round((1 - product.score) * 100)}%
                   </span>
                 )}
              </div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground">{product.name}</h1>
              <p className="text-3xl font-light text-primary mt-4">${product.price.toLocaleString()}</p>
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed">
              A beautiful {product.material.toLowerCase()} {product.category.toLowerCase()} showcasing exquisite 
              craftsmanship and timeless elegance. Perfect for special occasions or everyday luxury.
            </p>

            <div className="grid grid-cols-2 gap-4 py-6 border-y border-border/50">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <p className="text-sm text-muted-foreground">{spec.label}</p>
                  <p className="font-medium">{spec.value}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button size="lg" className="flex-1 text-lg h-14 bg-black hover:bg-black/90 text-white">
                <ShoppingBag className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
              <Link href="/ar-try-on" className="flex-1">
                <Button size="lg" variant="outline" className="w-full text-lg h-14 border-primary text-primary hover:bg-primary/10">
                  <Camera className="w-5 h-5 mr-2" />
                  Virtual Try-On
                </Button>
              </Link>
            </div>
            
            {/* AI Recommendations */}
            {similar.length > 0 && (
              <div className="pt-8 space-y-4">
                <h3 className="font-serif text-xl font-medium flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  You might also love
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {similar.map((item) => (
                    <Link key={item.id} href={`/product/${item.id}`}>
                      <div className="relative aspect-square rounded-lg overflow-hidden bg-muted hover:ring-2 hover:ring-primary transition-all">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
