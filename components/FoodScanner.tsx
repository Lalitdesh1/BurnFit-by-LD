
import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, X, Check, Loader2, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import { analyzeFoodImage } from '../services/geminiService';

interface FoodScannerProps {
  onScan: (food: { name: string; calories: number; description: string }) => void;
  onCancel: () => void;
}

const FoodScanner: React.FC<FoodScannerProps> = ({ onScan, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [mode, setMode] = useState<'selection' | 'camera'>('selection');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanResult, setScanResult] = useState<{ name: string; calories: number; details: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setError(null);
    setMode('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' },
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error(err);
      setError("Camera access denied. Please enable camera permissions or use the 'Attach' option.");
      setMode('selection');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const processImage = async (base64Image: string) => {
    setIsAnalyzing(true);
    stopCamera();

    try {
      const result = await analyzeFoodImage(base64Image);
      setScanResult(result);
    } catch (err: any) {
      setError(err.message || "Failed to analyze meal.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const captureFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const context = canvasRef.current.getContext('2d');
    if (!context) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
    
    const base64Image = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
    await processImage(base64Image);
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const result = event.target?.result as string;
      if (result) {
        const base64Image = result.split(',')[1];
        await processImage(base64Image);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRetry = () => {
    setScanResult(null);
    setError(null);
    if (mode === 'camera') {
      startCamera();
    } else {
      setMode('selection');
    }
  };

  const handleBackToSelection = () => {
    stopCamera();
    setMode('selection');
    setError(null);
  };

  // UI for selecting mode
  if (mode === 'selection' && !scanResult && !error && !isAnalyzing) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col p-8">
        <button onClick={onCancel} className="self-start p-2 -ml-2 text-gray-500 mb-8">
          <X size={28} />
        </button>
        
        <div className="flex-1 flex flex-col justify-center gap-12">
          <div className="text-center">
            <h2 className="text-3xl font-black text-gray-900 mb-2">Identify Meal</h2>
            <p className="text-gray-500 font-medium">Choose how you want to log your food</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <button 
              onClick={startCamera}
              className="group flex flex-col items-center gap-4 p-8 bg-blue-50 border-2 border-blue-100 rounded-[2.5rem] active:scale-95 transition-all"
            >
              <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg">
                <Camera size={40} />
              </div>
              <div className="text-center">
                <div className="text-xl font-black text-blue-900">Open Camera</div>
                <div className="text-sm font-medium text-blue-600/70">Scan your food live</div>
              </div>
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="group flex flex-col items-center gap-4 p-8 bg-gray-50 border-2 border-gray-100 rounded-[2.5rem] active:scale-95 transition-all"
            >
              <div className="w-20 h-20 bg-gray-600 rounded-full flex items-center justify-center text-white shadow-lg">
                <ImageIcon size={40} />
              </div>
              <div className="text-center">
                <div className="text-xl font-black text-gray-900">Attach Image</div>
                <div className="text-sm font-medium text-gray-500">Pick from your gallery</div>
              </div>
            </button>
          </div>
        </div>

        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileAttach}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileAttach}
      />

      <div className="relative flex-1 overflow-hidden bg-gray-900 flex items-center justify-center">
        {mode === 'camera' && !scanResult && !isAnalyzing && !error && (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 border-[40px] border-black/30 pointer-events-none">
              <div className="w-full h-full border-2 border-white/50 rounded-2xl relative">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-lg" />
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-lg" />
              </div>
            </div>
          </>
        )}
        
        <canvas ref={canvasRef} className="hidden" />

        {isAnalyzing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white p-8 text-center">
            <Loader2 className="w-12 h-12 animate-spin mb-4 text-blue-400" />
            <h3 className="text-xl font-bold">Identifying your meal...</h3>
            <p className="text-gray-300 mt-2">Estimating calories and ingredients.</p>
          </div>
        )}

        {scanResult && (
          <div className="absolute inset-x-0 bottom-0 bg-white rounded-t-[2.5rem] p-8 animate-slideUp overflow-y-auto max-h-[70vh]">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1 mr-4">
                <h3 className="text-2xl font-black text-gray-800">{scanResult.name}</h3>
                <div className="bg-blue-100 inline-block text-blue-600 px-3 py-1 rounded-lg font-black mt-1">
                  {scanResult.calories} kcal
                </div>
              </div>
              <button onClick={onCancel} className="text-gray-400 p-1">
                <X size={24} />
              </button>
            </div>
            
            <div className="mb-6">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Detailed Breakdown</h4>
              <p className="text-gray-600 font-medium bg-gray-50 p-4 rounded-xl leading-relaxed whitespace-pre-line">
                {scanResult.details}
              </p>
            </div>
            
            <div className="flex gap-4 sticky bottom-0 bg-white pt-2">
              <button 
                onClick={handleRetry}
                className="flex-1 py-4 bg-gray-100 text-gray-700 rounded-2xl font-bold flex items-center justify-center gap-2"
              >
                <RefreshCw size={20} /> Retry
              </button>
              <button 
                onClick={() => onScan({ name: scanResult.name, calories: scanResult.calories, description: scanResult.details })}
                className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg"
              >
                <Check size={20} /> Log Meal
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white p-8 text-center">
            <div className="bg-red-500 p-4 rounded-full mb-4">
              <X className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Oops!</h3>
            <p className="text-gray-300 mt-2">{error}</p>
            <div className="flex flex-col gap-3 w-full mt-6">
              <button onClick={handleRetry} className="w-full px-8 py-4 bg-white text-gray-900 rounded-2xl font-bold shadow-lg">
                Try Again
              </button>
              <button onClick={handleBackToSelection} className="w-full px-8 py-4 bg-gray-800 text-white rounded-2xl font-bold">
                Go Back
              </button>
            </div>
          </div>
        )}
      </div>

      {mode === 'camera' && !scanResult && !isAnalyzing && !error && (
        <div className="bg-black/90 p-8 flex justify-between items-center pb-12">
          <button onClick={handleBackToSelection} className="text-white p-2 active:scale-90 transition-transform">
            <ArrowLeft size={28} />
          </button>
          
          <button 
            onClick={captureFrame}
            className="w-20 h-20 bg-white rounded-full border-8 border-gray-400/30 flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-14 h-14 bg-white rounded-full border-2 border-gray-200 shadow-inner" />
          </button>
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="text-white p-2 flex flex-col items-center gap-1 active:scale-90 transition-transform"
          >
            <ImageIcon size={28} />
            <span className="text-[10px] font-bold uppercase">Attach</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default FoodScanner;
