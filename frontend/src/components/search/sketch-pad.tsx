"use client";

import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eraser, Pencil, RotateCcw, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SketchPad({ onSketchComplete }: { onSketchComplete?: (blob: Blob) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pencil' | 'eraser'>('pencil');
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set high resolution
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    
    // Fill white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, rect.height);

    setContext(ctx);
  }, []);

  const getCoordinates = (event: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in event) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      clientX = (event as React.MouseEvent).clientX;
      clientY = (event as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const { x, y } = getCoordinates(e);
    context?.beginPath();
    context?.moveTo(x, y);
    e.preventDefault(); // Prevent scrolling on touch
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !context) return;
    const { x, y } = getCoordinates(e);
    
    context.lineWidth = tool === 'eraser' ? 20 : 3;
    context.strokeStyle = tool === 'eraser' ? '#ffffff' : '#000000';
    
    context.lineTo(x, y);
    context.stroke();
    e.preventDefault();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    context?.closePath();
    
    // Auto-save/export logic could go here
    exportCanvas();
  };

  const clearCanvas = () => {
    if (!context || !canvasRef.current) return;
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const exportCanvas = () => {
    canvasRef.current?.toBlob((blob) => {
      if (blob && onSketchComplete) {
        onSketchComplete(blob);
      }
    }, 'image/png');
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-2xl mx-auto">
      <div className="flex gap-2">
        <Button 
          variant={tool === 'pencil' ? 'default' : 'outline'} 
          size="icon" 
          onClick={() => setTool('pencil')}
        >
          <Pencil className="w-4 h-4" />
        </Button>
        <Button 
          variant={tool === 'eraser' ? 'default' : 'outline'} 
          size="icon" 
          onClick={() => setTool('eraser')}
        >
          <Eraser className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={clearCanvas}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      <div className="relative w-full aspect-square md:aspect-video border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-white shadow-sm touch-none">
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      
      <p className="text-sm text-muted-foreground">Draw a rough shape of the jewelry you want to find.</p>
    </div>
  );
}
