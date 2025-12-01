import React, { useState, useRef } from 'react';
import { StickerStyle } from '../types';
import { generateStickerImage } from '../services/gemini';
import { Wand2, Loader2, ImagePlus, X } from 'lucide-react';

interface GeneratorProps {
  onGenerated: (url: string, prompt: string, style: StickerStyle) => void;
}

export const Generator: React.FC<GeneratorProps> = ({ onGenerated }) => {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<StickerStyle>(StickerStyle.CUTE_MASCOT);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("圖片大小請限制在 5MB 以內");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setReferenceImage(event.target.result as string);
          setError(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setReferenceImage(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    
    setLoading(true);
    setError(null);
    try {
      // Pass referenceImage (can be null) to the service
      const imageUrl = await generateStickerImage(prompt, style, referenceImage || undefined);
      onGenerated(imageUrl, prompt, style);
    } catch (err: any) {
      setError(err.message || "生成貼圖失敗。請檢查您的 API Key。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <h2 className="text-xl font-bold mb-4 text-slate-800 flex items-center gap-2">
        <Wand2 className="text-[#06C755]" /> 製作貼圖
      </h2>
      
      <div className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">風格 (Style)</label>
            <select 
                value={style} 
                onChange={(e) => setStyle(e.target.value as StickerStyle)}
                className="w-full p-3 rounded-lg border border-slate-200 focus:border-[#06C755] focus:ring-1 focus:ring-[#06C755] outline-none"
            >
                {Object.values(StickerStyle).map((s) => (
                    <option key={s} value={s}>{s}</option>
                ))}
            </select>
        </div>

        {/* Reference Image Upload */}
        <div>
             <label className="block text-sm font-medium text-slate-600 mb-1">參考圖片 (選填)</label>
             {!referenceImage ? (
                 <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-24 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#06C755] hover:bg-green-50 transition-colors text-slate-400 gap-1"
                 >
                     <ImagePlus size={24} />
                     <span className="text-xs">上傳圖片作為參考 (人物/寵物/草圖)</span>
                 </div>
             ) : (
                 <div className="relative w-24 h-24 group">
                     <img src={referenceImage} alt="Reference" className="w-full h-full object-cover rounded-lg border border-slate-200" />
                     <button 
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full p-1 shadow-md border border-slate-100 hover:bg-red-50"
                     >
                         <X size={14} />
                     </button>
                 </div>
             )}
             <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange}
             />
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">提示詞 (Prompt)</label>
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="例如：一隻快樂的胖貓吃披薩，表情興奮"
                className="w-full p-3 h-24 rounded-lg border border-slate-200 focus:border-[#06C755] focus:ring-1 focus:ring-[#06C755] outline-none resize-none"
            />
        </div>

        {error && (
            <div className="text-red-500 text-sm bg-red-50 p-2 rounded">
                {error}
            </div>
        )}

        <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-all ${
                loading || !prompt 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-[#06C755] hover:bg-[#05b34c] shadow-lg shadow-green-100'
            }`}
        >
            {loading ? (
                <><Loader2 className="animate-spin" /> 生成中...</>
            ) : (
                '生成貼圖'
            )}
        </button>
      </div>
    </div>
  );
};