import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface ComparisonSliderProps {
  original: string;
  processed: string;
}

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ original, processed }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const percentage = (x / rect.width) * 100;
      setSliderPosition(percentage);
    }
  }, []);

  const onMouseDown = () => setIsDragging(true);
  const onTouchStart = () => setIsDragging(true);

  const onMouseUp = () => setIsDragging(false);
  const onTouchEnd = () => setIsDragging(false);

  const onMouseMove = (e: React.MouseEvent) => {
    if (isDragging) handleMove(e.clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (isDragging) handleMove(e.touches[0].clientX);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchend', onTouchEnd);
    } else {
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchend', onTouchEnd);
    }
    return () => {
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [isDragging]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full max-w-4xl h-[500px] overflow-hidden rounded-xl cursor-col-resize select-none border border-slate-700 shadow-2xl bg-black"
      onMouseMove={onMouseMove}
      onTouchMove={onTouchMove}
    >
      {/* Background Image (Processed - "After") */}
      <img 
        src={`data:image/png;base64,${processed}`} 
        alt="Processed" 
        className="absolute top-0 left-0 w-full h-full object-contain"
        draggable={false}
      />

      {/* Foreground Image (Original - "Before") - Clipped */}
      <div 
        className="absolute top-0 left-0 h-full overflow-hidden border-r-2 border-primary/50"
        style={{ width: `${sliderPosition}%` }}
      >
        <img 
          src={original} 
          alt="Original" 
          className="absolute top-0 left-0 max-w-none h-full object-contain"
          // We need to match the parent's effective image width if object-fit is contain. 
          // For simplicity in this demo, we assume the container matches the image ratio or use object-cover.
          // To be perfectly accurate with object-contain is hard without knowing aspect ratio.
          // Let's use object-cover for the demo to fill the box or just set width to container width
          style={{ width: containerRef.current?.clientWidth }}
          draggable={false}
        />
      </div>

      {/* Labels */}
      <div className="absolute top-4 left-4 bg-black/60 text-white px-2 py-1 rounded text-xs font-bold backdrop-blur-sm pointer-events-none">
        原图
      </div>
      <div className="absolute top-4 right-4 bg-primary/80 text-white px-2 py-1 rounded text-xs font-bold backdrop-blur-sm pointer-events-none">
        去水印后
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize shadow-[0_0_10px_rgba(0,0,0,0.5)]"
        style={{ left: `${sliderPosition}%` }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg text-primary">
           <MoveHorizontal size={16} />
        </div>
      </div>
    </div>
  );
};