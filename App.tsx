import React, { useState, useCallback } from 'react';
import { Generator } from './components/Generator';
import { ChatPreview } from './components/ChatPreview';
import { Sticker, StickerStyle } from './types';
import { processForLineSticker } from './utils/imageProcessing';
import { Download, Trash2, CheckCircle2, Eraser, Info } from 'lucide-react';
import JSZip from 'jszip';
import saveAs from 'file-saver';

// Note: JSZip and file-saver need to be available. Since we can't npm install here,
// we assume standard module availability or shim.
// However, in a real environment, you'd `npm install jszip file-saver --save`
// Here we will mock the functionality if libraries are missing or assume the user installs them.
// To make this fully functional in this specific "generate code" prompt context, 
// I will just use standard imports assuming the environment handles it 
// or I'd need to use CDN links in index.html for them if I wasn't using ESM imports.
// For the purpose of this React task, standard imports are the way to go.

const App: React.FC = () => {
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [selectedStickers, setSelectedStickers] = useState<Set<string>>(new Set());

  const handleStickerGenerated = useCallback((url: string, prompt: string, style: StickerStyle) => {
    const newSticker: Sticker = {
      id: Date.now().toString(),
      url, // Initially the raw output from Gemini
      prompt,
      style,
      isTransparent: false,
      createdAt: Date.now()
    };
    setStickers(prev => [newSticker, ...prev]);
  }, []);

  const handleRemoveBackground = async (stickerId: string) => {
    const sticker = stickers.find(s => s.id === stickerId);
    if (!sticker) return;

    try {
        // Optimistically update UI
        const processedUrl = await processForLineSticker(sticker.url);
        setStickers(prev => prev.map(s => 
            s.id === stickerId 
            ? { ...s, url: processedUrl, isTransparent: true } 
            : s
        ));
    } catch (e) {
        alert("背景處理失敗。");
        console.error(e);
    }
  };

  const handleDelete = (id: string) => {
    setStickers(prev => prev.filter(s => s.id !== id));
    const newSelected = new Set(selectedStickers);
    newSelected.delete(id);
    setSelectedStickers(newSelected);
  };

  const toggleSelection = (id: string) => {
      const newSet = new Set(selectedStickers);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedStickers(newSet);
  };

  const handleExport = async () => {
      if (selectedStickers.size === 0) {
          alert("請至少選擇一張貼圖進行匯出。");
          return;
      }
      
      const zip = new JSZip();
      const folder = zip.folder("line_stickers");
      
      let count = 1;
      for (const id of selectedStickers) {
          const sticker = stickers.find(s => s.id === id);
          if (sticker) {
              // Convert Data URL to Blob
              const response = await fetch(sticker.url);
              const blob = await response.blob();
              folder?.file(`sticker_${count.toString().padStart(2, '0')}.png`, blob);
              count++;
          }
      }

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "sticker_pack.zip");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="bg-[#06C755] text-white p-1.5 rounded-lg font-bold text-lg">StickerAI</div>
                <h1 className="font-semibold text-slate-800 hidden sm:block">Line 貼圖生成器</h1>
            </div>
            
            <div className="flex gap-4">
                <button 
                    onClick={handleExport}
                    disabled={selectedStickers.size === 0}
                    className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors ${
                        selectedStickers.size > 0 
                        ? 'bg-slate-800 text-white hover:bg-slate-700' 
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                >
                    <Download size={16} /> 匯出貼圖包 ({selectedStickers.size})
                </button>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Generator & Collection */}
        <div className="lg:col-span-8 space-y-8">
            <Generator onGenerated={handleStickerGenerated} />

            {/* Sticker Collection */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center justify-between">
                    <span>生成紀錄</span>
                    <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                        {stickers.length} 張
                    </span>
                </h3>
                
                {stickers.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300 text-slate-400">
                        <div className="mb-2">尚未生成任何貼圖。</div>
                        <div className="text-sm">在上方輸入提示詞開始創作吧！</div>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {stickers.map((sticker) => (
                            <div 
                                key={sticker.id} 
                                className={`group relative bg-white rounded-xl border-2 transition-all overflow-hidden ${
                                    selectedStickers.has(sticker.id) ? 'border-[#06C755]' : 'border-transparent hover:border-slate-200 shadow-sm'
                                }`}
                            >
                                {/* Image Container */}
                                <div 
                                    className="aspect-square p-4 flex items-center justify-center cursor-pointer bg-[url('https://www.transparenttextures.com/patterns/subtle-grey.png')]"
                                    onClick={() => toggleSelection(sticker.id)}
                                >
                                    <img src={sticker.url} alt={sticker.prompt} className="max-w-full max-h-full object-contain transition-transform group-hover:scale-105" />
                                </div>

                                {/* Controls Overlay */}
                                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleDelete(sticker.id); }}
                                        className="p-1.5 bg-white text-red-500 rounded-full shadow-sm hover:bg-red-50"
                                        title="刪除"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                
                                <div className="absolute bottom-0 w-full bg-white/90 backdrop-blur-sm border-t border-slate-100 p-2 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                     {!sticker.isTransparent ? (
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleRemoveBackground(sticker.id); }}
                                            className="text-[10px] font-medium text-slate-600 flex items-center gap-1 hover:text-[#06C755]"
                                        >
                                            <Eraser size={12} /> 一鍵去背
                                        </button>
                                     ) : (
                                        <span className="text-[10px] text-[#06C755] flex items-center gap-1 font-medium">
                                            <CheckCircle2 size={12} /> 已去背
                                        </span>
                                     )}
                                     
                                     <div 
                                        className={`w-5 h-5 rounded-full border flex items-center justify-center cursor-pointer ${
                                            selectedStickers.has(sticker.id) 
                                            ? 'bg-[#06C755] border-[#06C755] text-white' 
                                            : 'border-slate-300 bg-white'
                                        }`}
                                        onClick={(e) => { e.stopPropagation(); toggleSelection(sticker.id); }}
                                     >
                                         {selectedStickers.has(sticker.id) && <CheckCircle2 size={12} />}
                                     </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>

        {/* Right Column: Preview */}
        <div className="lg:col-span-4">
            <div className="sticky top-24">
                <div className="flex items-center justify-between mb-4">
                     <h3 className="text-lg font-bold text-slate-800">預覽</h3>
                     <div className="group relative">
                        <Info size={16} className="text-slate-400 cursor-help" />
                        <div className="absolute right-0 w-48 bg-slate-800 text-white text-xs p-2 rounded hidden group-hover:block z-50">
                            點擊聊天輸入框中的貼圖即可測試發送效果。
                        </div>
                     </div>
                </div>
                <ChatPreview stickers={stickers} onStickerClick={() => {}} />
                
                <div className="mt-6 bg-blue-50 p-4 rounded-xl text-sm text-blue-800 border border-blue-100">
                    <h4 className="font-semibold mb-2">Line 貼圖規範說明</h4>
                    <ul className="list-disc list-inside space-y-1 text-blue-700/80">
                        <li>最大尺寸：370 x 320 px (系統自動處理)</li>
                        <li>格式：PNG (含透明背景)</li>
                        <li>邊距：建議保留約 10px 空白邊距</li>
                    </ul>
                </div>
            </div>
        </div>

      </main>
    </div>
  );
};

export default App;