import React, { useState } from 'react';
import { MessageSquare, Send, X, Bot } from 'lucide-react';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Namaste! I am your Health Assistant. How can I help you today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');

  const botLogic = (query) => {
    const q = query.toLowerCase();
    if (q.includes('health') || q.includes('fever') || q.includes('sick')) {
        return "If you are feeling unwell, please visit the nearest doctor or a health camp. You can find them in your dashboard!";
    } else if (q.includes('scheme') || q.includes('awaz')) {
        return "The AWAZ scheme provides health insurance for migrant workers in Kerala. You can check your status in the 'Insurance' section.";
    } else if (q.includes('camp')) {
        return "Nearby camps are listed in your dashboard under 'Health Camps Near You'.";
    } else if (q.includes('doctor')) {
        return "You can view registered and verified doctors in the directory!";
    } else {
        return "I'm not sure about that. Try asking about 'health camps', 'AWAZ scheme', or 'finding a doctor'.";
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    
    setTimeout(() => {
        const botMsg = { text: botLogic(input), sender: 'bot' };
        setMessages(prev => [...prev, botMsg]);
    }, 600);
    
    setInput('');
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {isOpen ? (
        <div className="bg-white w-80 md:w-96 h-[500px] shadow-2xl rounded-[32px] flex flex-col overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-primary p-6 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot size={24} />
              <div>
                <h3 className="font-bold">HealthDoc Bot</h3>
                <p className="text-xs opacity-80">Online | Assistant</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)}><X size={20} /></button>
          </div>
          
          <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-gray-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm font-medium ${m.sender === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-none'}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t bg-white flex gap-2">
            <input 
              className="flex-grow bg-gray-100 rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition text-black" 
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              className="bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-primary text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all flex items-center justify-center border-4 border-white"
        >
          <MessageSquare size={28} />
        </button>
      )}
    </div>
  );
};

export default Chatbot;
