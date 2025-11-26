import React, { useCallback } from 'react';
import { Upload, FileImage, Camera } from 'lucide-react';

interface UploaderProps {
  onFileSelect: (file: File) => void;
}

export const Uploader: React.FC<UploaderProps> = ({ onFileSelect }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const file = e.dataTransfer.files?.[0];
      if (file && file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      className="w-full max-w-2xl mx-auto p-12 border-2 border-dashed border-slate-600 rounded-2xl bg-surface/50 hover:bg-surface hover:border-primary/50 transition-all duration-300 text-center cursor-pointer group relative overflow-hidden"
    >
       <input 
        type="file" 
        accept="image/*" 
        onChange={handleChange} 
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="p-4 bg-slate-800 rounded-full group-hover:scale-110 transition-transform duration-300 shadow-xl shadow-black/20">
          <Upload className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white mb-2">拖拽图片到这里</h3>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            支持 PNG, JPG, WEBP 格式。拖拽或点击上传。
          </p>
        </div>
        
        <div className="flex items-center space-x-2 text-xs text-slate-500 uppercase tracking-widest pt-4">
           <span>
             <FileImage size={14} className="inline mr-1" /> 高清画质
           </span>
           <span>•</span>
           <span>
             <Camera size={14} className="inline mr-1" /> 智能 AI
           </span>
        </div>
      </div>

      {/* Background Decorative Gradient */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
};