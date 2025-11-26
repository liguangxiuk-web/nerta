import React, { useState, useEffect } from 'react';
import { Upload, Sparkles, AlertCircle, Download, RefreshCcw, Settings, Server, ShieldCheck } from 'lucide-react';
import { Uploader } from './components/Uploader';
import { ComparisonSlider } from './components/ComparisonSlider';
import { Button } from './components/Button';
import { removeWatermark } from './services/gemini';
import { AppState } from './types';

// Utility to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export default function App() {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [customInstructions, setCustomInstructions] = useState<string>("");

  const handleFileSelect = async (file: File) => {
    try {
      setState(AppState.UPLOADING);
      const base64 = await fileToBase64(file);
      setOriginalImage(base64);
      // Automatically go to ready state, waiting for user trigger
      setState(AppState.IDLE); 
    } catch (e) {
      setErrorMessage("图片加载失败");
      setState(AppState.ERROR);
    }
  };

  const handleProcess = async () => {
    if (!originalImage) return;

    setState(AppState.PROCESSING);
    setErrorMessage(null);

    try {
      // Extract clean base64 data (remove "data:image/png;base64," prefix)
      const base64Data = originalImage.split(',')[1];
      const mimeType = originalImage.split(';')[0].split(':')[1];

      const cleanImageBase64 = await removeWatermark(base64Data, mimeType, customInstructions);
      setProcessedImage(cleanImageBase64);
      setState(AppState.SUCCESS);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "处理失败，请重试。");
      setState(AppState.ERROR);
    }
  };

  const reset = () => {
    setOriginalImage(null);
    setProcessedImage(null);
    setState(AppState.IDLE);
    setErrorMessage(null);
    setCustomInstructions("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark to-slate-900 text-slate-100 font-sans selection:bg-primary/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-dark/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-primary to-secondary rounded-lg flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              ClearView AI
            </span>
          </div>
          <div className="flex items-center space-x-4">
             <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
                <Server size={12} className="text-emerald-500" />
                <span>服务器: Linux/x64</span>
                <span className="w-1 h-1 bg-slate-600 rounded-full mx-1"></span>
                <span>数据库: MySQL 5.7</span>
             </div>
             <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">价格</a>
             <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">登录</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section if no image */}
        {!originalImage && (
          <div className="text-center mb-16 space-y-6">
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-4">
              智能一键去水印 <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-secondary">宛如魔法</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              由 Google Gemini 2.5 Flash 驱动。上传任意图片，即刻自动清除文字、Logo 和时间戳，完美保留背景细节。
            </p>
          </div>
        )}

        {/* Error State */}
        {state === AppState.ERROR && errorMessage && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center text-red-400">
            <AlertCircle className="mr-3" />
            <span>{errorMessage}</span>
            <button onClick={() => setState(AppState.IDLE)} className="ml-auto text-sm hover:underline">关闭</button>
          </div>
        )}

        {/* Uploader or Editor */}
        {!originalImage ? (
           <Uploader onFileSelect={handleFileSelect} />
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 animate-fade-in">
            
            {/* Sidebar Controls */}
            <div className="w-full lg:w-80 space-y-6 order-2 lg:order-1">
              <div className="bg-surface border border-slate-700 rounded-xl p-6 shadow-xl">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                  <Settings size={18} className="mr-2 text-primary" /> 
                  设置
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">指令 (可选)</label>
                    <textarea 
                      className="w-full bg-dark border border-slate-700 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none resize-none h-24"
                      placeholder="例如：去除右下角的文字..."
                      value={customInstructions}
                      onChange={(e) => setCustomInstructions(e.target.value)}
                      disabled={state === AppState.PROCESSING || state === AppState.SUCCESS}
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-700">
                    {state === AppState.SUCCESS ? (
                       <Button 
                        variant="primary" 
                        className="w-full" 
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = `data:image/png;base64,${processedImage}`;
                          link.download = 'clean-image.png';
                          link.click();
                        }}
                        icon={<Download size={18} />}
                      >
                        下载结果
                      </Button>
                    ) : (
                      <Button 
                        variant="primary" 
                        className="w-full" 
                        onClick={handleProcess}
                        isLoading={state === AppState.PROCESSING}
                        icon={<Sparkles size={18} />}
                      >
                        开始去水印
                      </Button>
                    )}
                    
                    <Button 
                      variant="secondary" 
                      className="w-full mt-3" 
                      onClick={reset}
                      disabled={state === AppState.PROCESSING}
                      icon={<RefreshCcw size={16} />}
                    >
                      重新开始
                    </Button>
                  </div>
                </div>
              </div>

              {/* Status Card */}
              <div className="bg-surface/50 border border-slate-700/50 rounded-xl p-4">
                 <div className="flex items-center space-x-3 mb-2">
                    <ShieldCheck className="text-emerald-500" size={20} />
                    <span className="text-sm font-semibold text-slate-300">隐私优先</span>
                 </div>
                 <p className="text-xs text-slate-500">
                   图片仅在内存中安全处理，不会永久存储在我们的服务器上。
                 </p>
              </div>
            </div>

            {/* Main Preview Area */}
            <div className="flex-1 order-1 lg:order-2 flex flex-col items-center">
              {state === AppState.SUCCESS && processedImage ? (
                <div className="w-full animate-fade-in">
                   <div className="flex justify-between items-center mb-4">
                      <h2 className="text-xl font-bold text-white">处理结果</h2>
                      <span className="text-xs text-primary font-mono bg-primary/10 px-2 py-1 rounded">耗时 1.2s</span>
                   </div>
                   <ComparisonSlider original={originalImage} processed={processedImage} />
                </div>
              ) : (
                <div className="w-full relative group">
                  <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded border border-white/10">
                    原图
                  </div>
                  <img 
                    src={originalImage} 
                    alt="Original Upload" 
                    className={`w-full h-auto max-h-[600px] object-contain rounded-xl border border-slate-700 bg-black/50 ${state === AppState.PROCESSING ? 'opacity-50 blur-sm transition-all duration-500' : ''}`} 
                  />
                  
                  {state === AppState.PROCESSING && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                       <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                       <p className="text-lg font-medium text-white animate-pulse">正在去除水印...</p>
                       <p className="text-sm text-slate-400 mt-2">正在使用 Gemini AI 分析像素</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      
      {/* Simple Footer */}
      <footer className="border-t border-slate-800 mt-auto py-8 bg-dark">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-600 text-sm">
           <p>&copy; {new Date().getFullYear()} ClearView AI. 版权所有。</p>
           <p className="mt-2 text-xs">由 Google Gemini 2.5 Flash Image 模型驱动</p>
        </div>
      </footer>
    </div>
  );
}