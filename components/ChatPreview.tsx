import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Sticker } from '../types';
import { Send, User, Menu, Smile } from 'lucide-react';

interface ChatPreviewProps {
  stickers: Sticker[];
  onStickerClick: (sticker: Sticker) => void;
}

export const ChatPreview: React.FC<ChatPreviewProps> = ({ stickers, onStickerClick }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'user',
      type: 'text',
      content: '嘿！你看我做的這些新貼圖。',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;
    
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'me',
      type: 'text',
      content: inputText,
      timestamp: new Date()
    };
    
    setMessages([...messages, newMessage]);
    setInputText('');

    // Simulate auto reply
    setTimeout(() => {
        setMessages(prev => [...prev, {
            id: (Date.now() + 1).toString(),
            sender: 'user',
            type: 'text',
            content: '哇！看起來好讚，是 AI 做的嗎？',
            timestamp: new Date()
        }]);
    }, 1500);
  };

  const handleSendSticker = (sticker: Sticker) => {
    const newMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'me',
        type: 'sticker',
        content: sticker.url,
        timestamp: new Date()
      };
      setMessages([...messages, newMessage]);
      setShowStickerPicker(false);
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-[375px] mx-auto border border-gray-300 rounded-3xl overflow-hidden shadow-2xl bg-[#8CABD9] relative">
      {/* Chat Header */}
      <div className="bg-[#2a3038] text-white p-4 flex items-center justify-between sticky top-0 z-10 opacity-90 backdrop-blur-sm">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center">
                <User size={16} />
            </div>
            <span className="font-semibold">朋友 A</span>
        </div>
        <Menu size={20} />
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'user' && (
                 <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center mr-2 self-start mt-1">
                 <User size={14} />
             </div>
            )}
            <div className={`max-w-[70%] ${msg.type === 'text' ? 'p-2.5 rounded-2xl text-sm shadow-sm' : ''} ${
              msg.sender === 'me' 
                ? (msg.type === 'text' ? 'bg-[#06C755] text-white rounded-tr-none' : '') 
                : (msg.type === 'text' ? 'bg-white text-black rounded-tl-none' : '')
            }`}>
              {msg.type === 'text' ? (
                msg.content
              ) : (
                <img src={msg.content} alt="sticker" className="w-24 h-24 object-contain drop-shadow-md" />
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white p-3 flex flex-col gap-2">
        {showStickerPicker && (
            <div className="h-32 overflow-x-auto whitespace-nowrap border-b border-gray-100 pb-2 mb-2 flex gap-2">
                {stickers.length === 0 ? (
                    <p className="text-xs text-gray-400 p-2">請先生成貼圖！</p>
                ) : (
                    stickers.map(s => (
                        <img 
                            key={s.id} 
                            src={s.url} 
                            className="h-20 w-20 object-contain cursor-pointer hover:bg-gray-100 rounded p-1"
                            onClick={() => handleSendSticker(s)}
                        />
                    ))
                )}
            </div>
        )}
        <div className="flex items-center gap-2">
            <button onClick={() => setShowStickerPicker(!showStickerPicker)} className="text-gray-500 hover:text-[#06C755]">
                <Smile size={24} />
            </button>
            <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="輸入訊息..."
            className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#06C755]"
            />
            <button onClick={handleSendMessage} className="text-[#06C755]">
                <Send size={24} />
            </button>
        </div>
      </div>
    </div>
  );
};