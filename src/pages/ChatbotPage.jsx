import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import { FiSend, FiMic, FiMicOff, FiVolume2, FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ChatbotPage = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    fetchSessions();
    fetchSuggestions();
    setMessages([{
      role: 'assistant',
      content: language === 'te' ? 'నమస్కారం! నేను గ్రామసాధి AI. మీకు ఏమి సహాయం చేయాలి?' :
               language === 'hi' ? 'नमस्ते! मैं ग्रामसाथी AI हूं। आपकी क्या सहायता कर सकता हूं?' :
               language === 'ta' ? 'வணக்கம்! நான் கிராம்சாதி AI. உங்களுக்கு எவ்வாறு உதவலாம்?' :
               'Hello! I am GramSaathi AI Assistant. How can I help you today?',
      timestamp: new Date(),
    }]);
  }, [language]);

  const fetchSessions = async () => {
    try {
      const { data } = await API.get('/chatbot/history');
      if (data.success) setSessions(data.sessions);
    } catch {}
  };

  const fetchSuggestions = async () => {
    try {
      const { data } = await API.get(`/chatbot/suggestions?language=${language}`);
      if (data.success) setSuggestions(data.questions);
    } catch {}
  };

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await API.post('/chatbot/message', {
        message: text.trim(),
        sessionId,
        language,
      });
      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response, timestamp: new Date() }]);
        setSessionId(data.sessionId);
        fetchSessions();
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Voice input not supported in this browser');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    const langCodes = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN' };
    recognition.lang = langCodes[language] || 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
    };
    recognition.onerror = () => { setListening(false); toast.error('Voice input failed'); };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const stopVoiceInput = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langCodes = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN' };
    utterance.lang = langCodes[language] || 'en-IN';
    utterance.rate = 0.9;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const newChat = () => {
    setSessionId(null);
    setMessages([{ role: 'assistant', content: 'Hello! How can I help you?', timestamp: new Date() }]);
  };

  const deleteSession = async (sid) => {
    try {
      await API.delete(`/chatbot/history/${sid}`);
      fetchSessions();
      if (sessionId === sid) newChat();
    } catch {}
  };

  const loadSession = async (sid) => {
    try {
      const { data } = await API.get(`/chatbot/history/${sid}`);
      if (data.success) {
        setMessages(data.session.messages.map(m => ({ ...m, timestamp: new Date(m.timestamp) })));
        setSessionId(sid);
      }
    } catch {}
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-gray-50 border-r border-gray-200 p-4">
        <button onClick={newChat}
          className="flex items-center gap-2 w-full bg-green-600 text-white px-4 py-3 rounded-xl mb-4 hover:bg-green-700 transition font-medium">
          <FiPlus /> New Chat
        </button>
        <div className="flex-1 overflow-y-auto space-y-2">
          {sessions.map((s) => (
            <div key={s.sessionId} className={`flex items-center justify-between p-3 rounded-xl cursor-pointer hover:bg-gray-200 transition ${sessionId === s.sessionId ? 'bg-green-100' : ''}`}>
              <div onClick={() => loadSession(s.sessionId)} className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{s.title}</p>
                <p className="text-xs text-gray-400">{new Date(s.updatedAt).toLocaleDateString()}</p>
              </div>
              <button onClick={() => deleteSession(s.sessionId)} className="text-gray-400 hover:text-red-500 ml-2">
                <FiTrash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 p-4 text-white flex items-center gap-3">
          <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-xl">🤖</div>
          <div>
            <h2 className="font-bold">GramSaathi AI</h2>
            <p className="text-xs text-green-100">Powered by Gemini AI • {language.toUpperCase()}</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-sm mr-2 flex-shrink-0 mt-1">🤖</div>
              )}
              <div className={`max-w-[75%] ${msg.role === 'user' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-800'} rounded-2xl px-4 py-3 text-sm leading-relaxed`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                <div className="flex items-center justify-between mt-1 gap-2">
                  <span className={`text-xs ${msg.role === 'user' ? 'text-green-200' : 'text-gray-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.role === 'assistant' && (
                    <button onClick={() => speakText(msg.content)} className="text-gray-400 hover:text-green-600">
                      <FiVolume2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-sm mr-2">🤖</div>
              <div className="bg-gray-100 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && messages.length <= 1 && (
          <div className="px-4 pb-2">
            <p className="text-xs text-gray-400 mb-2">Suggested questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.slice(0, 4).map((q, i) => (
                <button key={i} onClick={() => sendMessage(q)}
                  className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full hover:bg-green-100 transition">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <button onClick={listening ? stopVoiceInput : startVoiceInput}
              className={`p-3 rounded-xl transition flex-shrink-0 ${listening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              title={t('voiceInput')}>
              {listening ? <FiMicOff className="w-5 h-5" /> : <FiMic className="w-5 h-5" />}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder={listening ? 'Listening...' : t('typeMessage')}
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
              disabled={loading || listening}
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
              className="p-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition disabled:opacity-50 flex-shrink-0">
              <FiSend className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;