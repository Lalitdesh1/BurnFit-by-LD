
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, DailyLog, ChatMessage } from '../types';
import { getCoachFeedback } from '../services/geminiService';
import { Send, Smile } from 'lucide-react';

interface AICoachProps {
  profile: UserProfile;
  log: DailyLog;
}

const AICoach: React.FC<AICoachProps> = ({ profile, log }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "Hey! I'm LD, your personal burn coach. How are you feeling about your goals today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    const feedback = await getCoachFeedback(profile, log, updatedMessages);
    setMessages(prev => [...prev, { role: 'model', text: feedback }]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)]">
      <div className="p-6 bg-white border-b border-gray-100">
        <h2 className="text-2xl font-black flex items-center gap-2">
          <Smile className="text-blue-600" />
          LD Coach
        </h2>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Online & Motivated</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div 
              className={`max-w-[85%] px-5 py-3 rounded-[1.5rem] font-medium leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-gray-400 px-5 py-3 rounded-2xl rounded-tl-none border border-gray-100 flex gap-1">
              <span className="animate-bounce">.</span>
              <span className="animate-bounce [animation-delay:0.2s]">.</span>
              <span className="animate-bounce [animation-delay:0.4s]">.</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex gap-2 max-w-md mx-auto bg-gray-100 rounded-2xl p-2">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Talk to LD..."
            className="flex-1 bg-transparent px-4 py-2 outline-none text-gray-800 placeholder:text-gray-400"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="bg-blue-600 text-white p-3 rounded-xl active:scale-90 transition-all disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AICoach;
