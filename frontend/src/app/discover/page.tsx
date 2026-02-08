"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchBar } from "@/components/search/search-bar";
import { ImageUpload } from "@/components/search/image-upload";
import { SketchPad } from "@/components/search/sketch-pad";
import { Type, Image as ImageIcon, PenTool, Edit3 } from "lucide-react";
import { useSearch } from "@/lib/search-context";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function DiscoverPage() {
  const { performSearch, isSearching } = useSearch();
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sketchBlob, setSketchBlob] = useState<Blob | null>(null);
  const [currentMode, setCurrentMode] = useState<'text' | 'image' | 'sketch' | 'handwriting'>('text');

  const handleImageSearch = async () => {
    if (!selectedFile) {
      alert("Please upload an image first");
      return;
    }
    const mode = currentMode === 'handwriting' ? 'handwriting' : 'image';
    await performSearch(selectedFile, mode);
    router.push('/results');
  };

  const handleSketchSearch = async () => {
    if (!sketchBlob) {
      alert("Please draw something first");
      return;
    }
    const file = new File([sketchBlob], "sketch.png", { type: "image/png" });
    await performSearch(file, 'sketch');
    router.push('/results');
  };

  return (
    <main className="min-h-screen pt-24 pb-12 px-4 bg-background">
      <div className="max-w-4xl mx-auto space-y-8 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary">Discover Your Perfect Piece</h1>
          <p className="text-lg text-muted-foreground">
            Search by text, image, sketch, or handwriting. Our AI understands your intent.
          </p>
        </div>

        <Tabs defaultValue="text" className="w-full" onValueChange={(v) => {
          setCurrentMode(v as any);
          setSelectedFile(null);
          setSketchBlob(null);
        }}>
          <TabsList className="grid w-full grid-cols-4 max-w-2xl mx-auto mb-8 bg-secondary/50 p-2 h-auto rounded-xl">
            <TabsTrigger value="text" className="flex flex-col gap-2 py-3 data-[state=active]:bg-card shadow-sm rounded-lg">
              <Type className="w-5 h-5" />
              <span>Text</span>
            </TabsTrigger>
            <TabsTrigger value="image" className="flex flex-col gap-2 py-3 data-[state=active]:bg-card shadow-sm rounded-lg">
              <ImageIcon className="w-5 h-5" />
              <span>Image</span>
            </TabsTrigger>
            <TabsTrigger value="sketch" className="flex flex-col gap-2 py-3 data-[state=active]:bg-card shadow-sm rounded-lg">
              <PenTool className="w-5 h-5" />
              <span>Sketch</span>
            </TabsTrigger>
            <TabsTrigger value="handwriting" className="flex flex-col gap-2 py-3 data-[state=active]:bg-card shadow-sm rounded-lg">
              <Edit3 className="w-5 h-5" />
              <span>Handwriting</span>
            </TabsTrigger>
          </TabsList>

          <div className="bg-card border border-border/50 rounded-2xl p-6 md:p-12 shadow-lg min-h-[400px] flex items-center justify-center">
            <TabsContent value="text" className="w-full mt-0"> 
              <div className="space-y-8">
                <h3 className="text-2xl font-serif">Describe what you're looking for</h3>
                <SearchBar />
                <div className="flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
                  <span>Try:</span>
                  <button className="hover:text-primary underline">"Vintage gold necklace"</button>
                  <button className="hover:text-primary underline">"Ruby engagement ring"</button>
                  <button className="hover:text-primary underline">"Diamond studs"</button>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="image" className="w-full mt-0">
              <div className="space-y-6">
                <h3 className="text-2xl font-serif">Upload a photo to find similar items</h3>
                <ImageUpload onImageSelected={setSelectedFile} />
                {selectedFile && (
                  <Button 
                    size="lg" 
                    onClick={handleImageSearch}
                    disabled={isSearching}
                    className="mt-4"
                  >
                    {isSearching ? "Searching..." : "Find Similar Items"}
                  </Button>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="sketch" className="w-full mt-0">
              <div className="space-y-6">
                <h3 className="text-2xl font-serif">Draw your idea</h3>
                <SketchPad onSketchComplete={setSketchBlob} />
                {sketchBlob && (
                  <Button 
                    size="lg" 
                    onClick={handleSketchSearch}
                    disabled={isSearching}
                    className="mt-4"
                  >
                    {isSearching ? "Searching..." : "Search by Sketch"}
                  </Button>
                )}
              </div>
            </TabsContent>

             <TabsContent value="handwriting" className="w-full mt-0">
              <div className="space-y-6">
                <h3 className="text-2xl font-serif">Upload a handwritten note</h3>
                <ImageUpload onImageSelected={setSelectedFile} />
                <p className="text-sm text-muted-foreground">Upload a photo of your handwritten query (e.g. "Emerald ring with gold band")</p>
                {selectedFile && (
                  <Button 
                    size="lg" 
                    onClick={handleImageSearch}
                    disabled={isSearching}
                    className="mt-4"
                  >
                    {isSearching ? "Processing..." : "Read and Search"}
                  </Button>
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </main>
  );
}
