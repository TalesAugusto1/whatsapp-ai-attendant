'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Check, CheckCheck, Circle, Phone, Video, MoreVertical } from 'lucide-react';

interface Message {
  sender: 'user' | 'bot';
  content: string;
  timestamp: number;
}

export default function PremiumChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [phone, setPhone] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPhone(`55119${Math.floor(Math.random() * 100000000)}`);
  }, []);

  useEffect(() => {
    if (!phone) return;

    const loadMessages = async () => {
      try {
        const res = await fetch(`/api/chat?phone=${phone}`);
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages);
        } else {
          setTimeout(() => {
            const welcomeMsg: Message = {
              sender: 'bot',
              content: 'Olá! Bem-vindo à *Clínica Sorriso* 🦷\n\nSou sua assistente virtual. Como posso ajudar hoje?',
              timestamp: Date.now() / 1000,
            };
            setMessages([welcomeMsg]);
          }, 800);
        }
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    };

    loadMessages();
  }, [phone]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      sender: 'user',
      content: inputValue,
      timestamp: Date.now() / 1000,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, message: inputValue }),
      });

      const data = await res.json();

      setTimeout(() => {
        setIsTyping(false);
        const botMessage: Message = {
          sender: 'bot',
          content: data.response,
          timestamp: Date.now() / 1000,
        };
        setMessages(prev => [...prev, botMessage]);
      }, 1000);
    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatMessageContent = (content: string) => {
    return content.split('\n').map((line, i) => (
      <span key={i}>
        {line.split('*').map((part, j) => 
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
        {i < content.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-emerald-50 to-green-50 flex items-center justify-center p-8">
      <div className="relative">
        {/* Phone Frame */}
        <div className="relative w-[400px] h-[800px] bg-black rounded-[55px] shadow-2xl p-3">
          {/* Screen */}
          <div className="w-full h-full bg-white rounded-[48px] overflow-hidden flex flex-col">
            {/* WhatsApp Header */}
            <div className="bg-[#008069] px-4 py-3 flex items-center gap-3 shadow-sm">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl shadow-sm">
                  🦷
                </div>
                <Circle className="w-3 h-3 text-green-400 fill-green-400 absolute bottom-0 right-0 bg-white rounded-full" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold text-white text-sm">Clínica Sorriso</h2>
                <p className="text-xs text-green-100">online</p>
              </div>
              <div className="flex items-center gap-4">
                <Video className="w-5 h-5 text-white" />
                <Phone className="w-5 h-5 text-white" />
                <MoreVertical className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* Messages Area with WhatsApp Pattern */}
            <div 
              className="flex-1 overflow-y-auto p-4 space-y-2"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d1d7db' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                backgroundColor: '#e5ddd5'
              }}
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} mb-1`}
                >
                  <div
                    className={`max-w-[75%] rounded-lg px-3 py-2 shadow-sm relative ${
                      msg.sender === 'user'
                        ? 'bg-[#d9fdd3] rounded-br-none'
                        : 'bg-white rounded-bl-none'
                    }`}
                    style={{
                      wordBreak: 'break-word'
                    }}
                  >
                    <p className="text-[13px] text-gray-900 leading-relaxed">
                      {formatMessageContent(msg.content)}
                    </p>
                    <div className={`flex items-center gap-1 justify-end mt-1 ${
                      msg.sender === 'user' ? 'text-gray-600' : 'text-gray-500'
                    }`}>
                      <span className="text-[10px]">
                        {new Date(msg.timestamp * 1000).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {msg.sender === 'user' && (
                        <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start mb-1">
                  <div className="bg-white rounded-lg rounded-bl-none px-4 py-3 shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-[#f0f2f5] px-3 py-2 flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Mensagem"
                className="flex-1 bg-white rounded-full px-4 py-2.5 text-sm text-gray-900 placeholder-gray-500 focus:outline-none shadow-sm"
              />
              <button
                onClick={sendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="bg-[#008069] hover:bg-[#006d5b] disabled:bg-gray-300 text-white rounded-full p-2.5 transition-colors shadow-sm disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Phone Notch */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-7 bg-black rounded-b-3xl"></div>
        </div>

        {/* Link to Dashboard - Hidden in production captures */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-6 text-center">
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-800 transition-colors"
            >
              <span>→ Acessar Painel do Atendente</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
