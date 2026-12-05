'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Calendar, Clock, TrendingUp, User, Send, ChevronRight, CheckCircle2, AlertCircle, Bot } from 'lucide-react';

interface Conversation {
  id: number;
  phone: string;
  name: string | null;
  status: string;
  updated_at: number;
  last_message: string;
  message_count: number;
}

interface Message {
  id: number;
  sender: string;
  content: string;
  timestamp: number;
}

interface Booking {
  id: number;
  name: string;
  service: string;
  date: string;
  time: string;
  status: string;
  phone: string;
  created_at: number;
}

export default function PremiumDashboard() {
  const [activeTab, setActiveTab] = useState<'conversations' | 'bookings'>('conversations');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyMessage, setReplyMessage] = useState('');

  useEffect(() => {
    loadConversations();
    loadBookings();
    const interval = setInterval(() => {
      loadConversations();
      if (selectedConversation) {
        loadMessages(selectedConversation);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedConversation]);

  const loadConversations = async () => {
    try {
      const res = await fetch('/api/attendant/conversations');
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const loadBookings = async () => {
    try {
      const res = await fetch('/api/attendant/bookings');
      const data = await res.json();
      setBookings(data.bookings || []);
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const loadMessages = async (conversationId: number) => {
    try {
      const res = await fetch(`/api/attendant/messages?conversationId=${conversationId}`);
      const data = await res.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const handleConversationClick = (conversationId: number) => {
    setSelectedConversation(conversationId);
    loadMessages(conversationId);
  };

  const sendReply = async () => {
    if (!replyMessage.trim() || !selectedConversation) return;

    try {
      await fetch('/api/attendant/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: selectedConversation,
          message: replyMessage,
        }),
      });

      setReplyMessage('');
      loadMessages(selectedConversation);
      loadConversations();
    } catch (error) {
      console.error('Error sending reply:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      bot: 'bg-blue-50 text-blue-700 border-blue-200',
      waiting: 'bg-amber-50 text-amber-700 border-amber-200',
      human: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      bot: 'Bot',
      waiting: 'Aguardando',
      human: 'Atendido',
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getStatusIcon = (status: string) => {
    if (status === 'bot') return <Bot className="w-3.5 h-3.5" />;
    if (status === 'waiting') return <AlertCircle className="w-3.5 h-3.5" />;
    return <CheckCircle2 className="w-3.5 h-3.5" />;
  };

  const todayConversations = conversations.filter(c => {
    const today = new Date().toDateString();
    const convDate = new Date(c.updated_at * 1000).toDateString();
    return convDate === today;
  }).length;

  const botResolvedRate = conversations.length > 0
    ? Math.round((conversations.filter(c => c.status === 'bot').length / conversations.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white text-xl shadow-sm">
              🦷
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Clínica Sorriso</h1>
              <p className="text-sm text-gray-500">Painel do Atendente</p>
            </div>
          </div>
          {process.env.NODE_ENV === 'development' && (
            <a
              href="/chat"
              className="text-sm text-teal-600 hover:text-teal-700 font-medium transition-colors"
            >
              ← Ver Chat
            </a>
          )}
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto p-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs font-medium text-gray-500">HOJE</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">{todayConversations}</p>
            <p className="text-sm text-gray-600">Conversas</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-emerald-50 rounded-lg">
                <Calendar className="w-5 h-5 text-emerald-600" />
              </div>
              <span className="text-xs font-medium text-gray-500">TOTAL</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">{bookings.length}</p>
            <p className="text-sm text-gray-600">Agendamentos</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-xs font-medium text-gray-500">BOT</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">{botResolvedRate}%</p>
            <p className="text-sm text-gray-600">Taxa de resolução</p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-amber-50 rounded-lg">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-xs font-medium text-gray-500">MÉDIA</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mb-1">&lt;2min</p>
            <p className="text-sm text-gray-600">Tempo de resposta</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('conversations')}
              className={`flex-1 px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'conversations'
                  ? 'text-teal-700 bg-teal-50/50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Conversas ({conversations.length})
              </span>
              {activeTab === 'conversations' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`flex-1 px-6 py-4 font-medium text-sm transition-colors relative ${
                activeTab === 'bookings'
                  ? 'text-teal-700 bg-teal-50/50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4" />
                Agendamentos ({bookings.length})
              </span>
              {activeTab === 'bookings' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600"></div>
              )}
            </button>
          </div>

          {activeTab === 'conversations' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3">
              {/* Conversations List */}
              <div className="lg:col-span-1 border-r border-gray-200 overflow-y-auto max-h-[600px]">
                {conversations.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p>Nenhuma conversa ainda</p>
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => handleConversationClick(conv.id)}
                      className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation === conv.id ? 'bg-teal-50' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                          {conv.name ? conv.name.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-sm text-gray-900 truncate">
                              {conv.name || conv.phone}
                            </span>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full border flex items-center gap-1 ${getStatusColor(conv.status)}`}>
                              {getStatusIcon(conv.status)}
                              {getStatusLabel(conv.status)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 truncate mb-1">{conv.last_message}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(conv.updated_at * 1000).toLocaleString('pt-BR', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Conversation Detail */}
              <div className="lg:col-span-2">
                {selectedConversation ? (
                  <div className="flex flex-col h-[600px]">
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${
                            msg.sender === 'user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-[75%] rounded-xl px-4 py-3 shadow-sm ${
                              msg.sender === 'user'
                                ? 'bg-blue-500 text-white'
                                : msg.sender === 'bot'
                                ? 'bg-white text-gray-900 border border-gray-200'
                                : 'bg-teal-500 text-white'
                            }`}
                          >
                            <div className="text-xs font-semibold mb-1 opacity-75">
                              {msg.sender === 'user' ? 'Cliente' : msg.sender === 'bot' ? 'Bot' : 'Atendente'}
                            </div>
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                            <p className="text-xs mt-2 opacity-75">
                              {new Date(msg.timestamp * 1000).toLocaleTimeString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-white border-t border-gray-200">
                      <div className="flex items-center gap-3">
                        <input
                          type="text"
                          value={replyMessage}
                          onChange={(e) => setReplyMessage(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && sendReply()}
                          placeholder="Digite sua resposta..."
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                        />
                        <button
                          onClick={sendReply}
                          disabled={!replyMessage.trim()}
                          className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg px-6 py-3 transition-colors disabled:cursor-not-allowed flex items-center gap-2 font-medium text-sm shadow-sm"
                        >
                          <Send className="w-4 h-4" />
                          Assumir Conversa
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[600px] text-gray-500">
                    <div className="text-center">
                      <MessageSquare className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                      <p className="font-medium">Selecione uma conversa</p>
                      <p className="text-sm text-gray-400 mt-1">Clique em uma conversa para ver os detalhes</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6">
              {bookings.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <Calendar className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium">Nenhum agendamento ainda</p>
                  <p className="text-sm text-gray-400 mt-1">Os agendamentos aparecerão aqui</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Cliente</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Serviço</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Data</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Horário</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking, index) => (
                        <tr key={booking.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${index %2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white font-medium text-xs">
                                {booking.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{booking.name}</p>
                                <p className="text-xs text-gray-500">{booking.phone}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-900">{booking.service}</td>
                          <td className="px-4 py-4 text-sm text-gray-600">
                            {new Date(booking.date + 'T00:00:00').toLocaleDateString('pt-BR', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-gray-900">{booking.time}</td>
                          <td className="px-4 py-4">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Confirmado
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
