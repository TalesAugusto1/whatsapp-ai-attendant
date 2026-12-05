'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Calendar, Send, User, Clock, CheckCircle, AlertCircle } from 'lucide-react';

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

export default function AttendantPanel() {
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
    }, 3000);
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

  const getStatusBadge = (status: string) => {
    const styles = {
      bot: 'bg-blue-100 text-blue-800',
      waiting: 'bg-yellow-100 text-yellow-800',
      human: 'bg-green-100 text-green-800',
    };
    const labels = {
      bot: 'Bot',
      waiting: 'Aguardando',
      human: 'Atendido',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">🦷 Painel do Atendente - Clínica Sorriso Demo</h1>
          <p className="text-sm text-gray-600 mt-1">Gerencie conversas e agendamentos</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('conversations')}
              className={`flex-1 px-6 py-3 font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                activeTab === 'conversations'
                  ? 'text-teal-700 border-b-2 border-teal-700 bg-teal-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Conversas ({conversations.length})
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`flex-1 px-6 py-3 font-medium text-sm flex items-center justify-center gap-2 transition-colors ${
                activeTab === 'bookings'
                  ? 'text-teal-700 border-b-2 border-teal-700 bg-teal-50'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Agendamentos ({bookings.length})
            </button>
          </div>

          {activeTab === 'conversations' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 divide-x divide-gray-200">
              <div className="lg:col-span-1 overflow-y-auto max-h-[600px]">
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
                      className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedConversation === conv.id ? 'bg-teal-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-sm text-gray-900">
                            {conv.name || conv.phone}
                          </span>
                        </div>
                        {getStatusBadge(conv.status)}
                      </div>
                      <p className="text-xs text-gray-600 truncate">{conv.last_message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(conv.updated_at * 1000).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-2">
                {selectedConversation ? (
                  <div className="flex flex-col h-[600px]">
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${
                            msg.sender === 'user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-[75%] rounded-lg px-4 py-2 shadow-sm ${
                              msg.sender === 'user'
                                ? 'bg-blue-100 text-gray-900'
                                : msg.sender === 'bot'
                                ? 'bg-white text-gray-900'
                                : 'bg-teal-100 text-gray-900'
                            }`}
                          >
                            <div className="text-xs font-semibold text-gray-600 mb-1">
                              {msg.sender === 'user' ? 'Cliente' : msg.sender === 'bot' ? 'Bot' : 'Atendente'}
                            </div>
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(msg.timestamp * 1000).toLocaleTimeString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-white border-t border-gray-200 flex items-center gap-2">
                      <input
                        type="text"
                        value={replyMessage}
                        onChange={(e) => setReplyMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendReply()}
                        placeholder="Digite sua resposta..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                      />
                      <button
                        onClick={sendReply}
                        disabled={!replyMessage.trim()}
                        className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg px-4 py-2 transition-colors disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        Enviar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[600px] text-gray-500">
                    <div className="text-center">
                      <MessageSquare className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                      <p>Selecione uma conversa</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-6">
              {bookings.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Calendar className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                  <p>Nenhum agendamento ainda</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Cliente</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Telefone</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Serviço</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Data</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Horário</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking) => (
                        <tr key={booking.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">{booking.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{booking.phone}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{booking.service}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(booking.date + 'T00:00:00').toLocaleDateString('pt-BR')}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{booking.time}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex items-center gap-1 w-fit">
                              <CheckCircle className="w-3 h-3" />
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

        <div className="text-center">
          <a
            href="/"
            className="inline-block text-sm text-teal-700 hover:text-teal-800 font-medium hover:underline"
          >
            ← Voltar para o Chat
          </a>
        </div>
      </div>
    </div>
  );
}
