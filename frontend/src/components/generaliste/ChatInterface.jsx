import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Stethoscope, Sparkles, AlertTriangle } from 'lucide-react';
import Spinner from '../ui/Spinner';
import Alert from '../ui/Alert';
import { chatGeneraliste } from '../../services/generalisteService';
import { getErrorMessage } from '../../utils/helpers';

const WELCOME_MESSAGE = `Bonjour ! Je suis votre médecin généraliste IA. Je peux vous aider à :
• Évaluer vos symptômes
• Vous conseiller sur des médicaments courants
• Identifier si votre situation nécessite une consultation urgente

Comment puis-je vous aider aujourd'hui ?`;

const QUICK_QUESTIONS = [
  { label: "Mal à la tête depuis 2 jours", emoji: '🤕' },
  { label: "Fièvre et frissons",            emoji: '🌡️' },
  { label: "Douleur thoracique",            emoji: '💔' },
  { label: "Médicaments pour un rhume",     emoji: '💊' },
];

/* ── Avatar ── */
const AiAvatar = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-md shadow-blue-200">
    <Stethoscope className="w-4 h-4 text-white" />
  </div>
);

/* ── Typing dots ── */
const TypingBubble = () => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 4 }}
    className="flex items-end gap-2.5"
  >
    <AiAvatar />
    <div className="bg-blue-50 border border-blue-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
      <div className="flex gap-1.5 items-center h-4">
        {[0, 0.18, 0.36].map((d, i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 0.85, delay: d, ease: 'easeInOut' }}
            className="w-2 h-2 bg-blue-400 rounded-full inline-block"
          />
        ))}
      </div>
    </div>
  </motion.div>
);

/* ── Message bubble ── */
const MessageBubble = ({ sender, message, urgent }) => {
  const isAi = sender === 'ai';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, x: isAi ? -8 : 8 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className={`flex items-end gap-2.5 ${isAi ? '' : 'flex-row-reverse'}`}
    >
      {isAi && <AiAvatar />}
      <div className="flex flex-col gap-1.5 max-w-[78%]">
        {urgent && isAi && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-200 rounded-full w-fit"
          >
            <AlertTriangle className="w-3 h-3 text-red-500" />
            <span className="text-xs font-semibold text-red-600">Consultation urgente recommandée</span>
          </motion.div>
        )}
        <div className={`
          px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
          ${isAi
            ? urgent
              ? 'bg-red-50 border border-red-200 text-gray-800 rounded-bl-sm'
              : 'bg-blue-50 border border-blue-100 text-gray-800 rounded-bl-sm'
            : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-br-sm shadow-blue-200'
          }
        `}>
          {message}
        </div>
      </div>
    </motion.div>
  );
};

/* ── Main ── */
const ChatInterface = ({ sessionId }) => {
  const [messages, setMessages] = useState([
    { sender: 'ai', message: WELCOME_MESSAGE, urgent: false },
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  const showSuggestions = messages.length <= 1 && !loading;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || !sessionId || loading) return;
    setMessages((prev) => [...prev, { sender: 'user', message: trimmed, urgent: false }]);
    setInput('');
    setLoading(true);
    setError('');
    try {
      const data = await chatGeneraliste({ session_id: sessionId, message: trimmed });
      setMessages((prev) => [...prev, { sender: 'ai', message: data.reply, urgent: data.urgent }]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden rounded-2xl border border-white/30 shadow-2xl shadow-black/20">

      {/* ── Header ── */}
      <div className="px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center gap-3 shrink-0 rounded-t-2xl">
        <motion.div
          animate={{ boxShadow: ['0 0 0px #fff','0 0 14px rgba(255,255,255,0.4)','0 0 0px #fff'] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 border border-white/30"
        >
          <Stethoscope className="w-5 h-5 text-white" />
        </motion.div>
        <div className="flex-1">
          <p className="text-sm font-bold text-white leading-tight">Dr. IA — Médecin Généraliste</p>
          <p className="text-xs text-white/70 flex items-center gap-1.5 mt-0.5">
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="w-1.5 h-1.5 bg-emerald-300 rounded-full inline-block"
            />
            En ligne · Prêt à vous aider
          </p>
        </div>
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4 scroll-smooth bg-white/10">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <MessageBubble key={i} {...msg} />
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {loading && <TypingBubble key="typing" />}
        </AnimatePresence>

        {/* Suggestions */}
        <AnimatePresence>
          {showSuggestions && (
            <motion.div
              key="chips"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5 }}
              className="pt-1 pl-10"
            >
              <div className="flex items-center gap-1.5 mb-2.5">
                <Sparkles className="w-3 h-3 text-blue-400" />
                <span className="text-xs font-medium text-blue-500">Questions fréquentes</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((q, i) => (
                  <motion.button
                    key={q.label}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.56 + i * 0.08, type: 'spring', stiffness: 280, damping: 24 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => sendMessage(q.label)}
                    disabled={!sessionId || loading}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-blue-200 text-blue-700 text-xs font-medium rounded-full shadow-sm hover:bg-blue-50 hover:border-blue-300 transition-all disabled:opacity-40"
                  >
                    <span>{q.emoji}</span> {q.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* ── Error ── */}
      <AnimatePresence>
        {error && (
          <motion.div
            key="err"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-2 shrink-0"
          >
            <Alert type="error" message={error} onClose={() => setError('')} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input bar ── */}
      <form
        onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
        className="px-4 py-3.5 border-t border-white/30 flex items-center gap-2.5 shrink-0 bg-white/60 backdrop-blur-sm"
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={sessionId ? 'Décrivez vos symptômes…' : 'Démarrage en cours…'}
          disabled={!sessionId || loading}
          className="flex-1 px-5 py-2.5 bg-white border border-blue-200 rounded-full text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent disabled:opacity-50 transition-all"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
          }}
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.90 }}
          disabled={!input.trim() || loading || !sessionId}
          className="shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-200 disabled:opacity-35 disabled:cursor-not-allowed"
        >
          {loading ? <Spinner size="sm" color="border-white" /> : <Send className="w-4 h-4" />}
        </motion.button>
      </form>
    </div>
  );
};

export default ChatInterface;
