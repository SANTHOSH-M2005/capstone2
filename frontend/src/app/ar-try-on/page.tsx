"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Camera, RefreshCw, Maximize2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function ARTryOnPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    async function setupCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
      }
    }
    setupCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center overflow-hidden">
      {/* Camera Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />
      
      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
        <div className="flex justify-between items-start pointer-events-auto">
          <Link href="/results">
             <Button size="icon" variant="secondary" className="rounded-full h-12 w-12 bg-black/50 text-white backdrop-blur-md hover:bg-black/70">
               <X className="w-6 h-6" />
             </Button>
          </Link>
          <div className="bg-black/50 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium">
            AR Try-On Beta
          </div>
        </div>

        {/* AR Controls (Mock) */}
        <div className="pointer-events-auto space-y-6">
           {/* Product Selection Carousel */}
           <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
             {[1, 2, 3].map((i) => (
               <div key={i} className={`relative w-16 h-16 rounded-full border-2 ${i === 1 ? 'border-primary' : 'border-transparent'} overflow-hidden shrink-0`}>
                 <Image 
                   src="https://images.unsplash.com/photo-1599643478518-17488fbbcd75?auto=format&fit=crop&q=80" 
                   alt="Ring" 
                   fill 
                   className="object-cover" 
                 />
               </div>
             ))}
           </div>

           <div className="flex justify-center gap-6 items-center pb-8 text-white">
              <Button size="icon" variant="ghost" className="hover:bg-white/20 rounded-full h-12 w-12">
                <RefreshCw className="w-6 h-6" />
              </Button>
              <div className="h-20 w-20 rounded-full border-4 border-white flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                <div className="h-16 w-16 bg-white rounded-full opacity-0 hover:opacity-100 transition-opacity" />
              </div>
              <Button size="icon" variant="ghost" className="hover:bg-white/20 rounded-full h-12 w-12">
                <Maximize2 className="w-6 h-6" />
              </Button>
           </div>
        </div>
      </div>
      
      {/* AR Marker Guide (Overlay) */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-30">
        <div className="w-64 h-64 border-2 border-dashed border-white rounded-full" />
        <p className="absolute mt-72 text-white font-medium text-shadow">Position your hand here</p>
      </div>
    </div>
  );
}
