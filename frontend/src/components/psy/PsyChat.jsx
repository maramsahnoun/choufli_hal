import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, Volume2, Brain, Sparkles, XCircle } from 'lucide-react';
import Spinner from '../ui/Spinner';
import Alert from '../ui/Alert';
import { sendPsychologueMessage } from '../../services/psychologueService';
import useSpeech from '../../hooks/useSpeech';
import { getErrorMessage } from '../../utils/helpers';

const SUGGESTIONS = [
  { label: 'Je me sens tres stresse', emoji: '😰' },
  { label: "Je souffre d'anxiete", emoji: '😟' },
  { label: 'Je traverse une depression', emoji: '💙' },
  { label: "J'ai des problemes de sommeil", emoji: '🌙' },
  { label: 'Je vis une rupture difficile', emoji: '💔' },
  { label: 'Comment gerer mes emotions ?', emoji: '🧘' },
];

const EMOTION_LABELS = {
  Happy: 'heureux',
  Sad: 'triste',
  Angry: 'en colere',
  Fear: 'apeure',
  Disgust: 'degoute',
  Surprise: 'surpris',
  Neutral: 'neutre',
};

const buildEmotionPrompt = (userMessage, liveEmotion) => {
  if (!liveEmotion?.has_face || !liveEmotion?.emotion) return userMessage;

  const emotionLabel = EMOTION_LABELS[liveEmotion.emotion] || liveEmotion.emotion.toLowerCase();

  return [
    'Contexte camera en temps reel :',
    `j observe une expression faciale qui semble ${emotionLabel}.`,
    'Dans ta reponse, combine les deux idees dans un seul message :',
    '1. dis doucement ce que tu percois sur le visage de l utilisateur,',
    '2. reponds a son message psychologique,',
    '3. donne une mini solution concrete, simple et immediate pour l aider un peu maintenant,',
    '4. termine par une question utile pour mieux comprendre sa situation et l aider davantage,',
    '5. garde un ton empathique, court et naturel en francais.',
    `Message utilisateur : ${userMessage}`,
  ].join(' ');
};

const AiAvatar = () => (
  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 shadow-md shadow-violet-200/60">
    <Brain className="h-4 w-4 text-white" />
  </div>
);

const TypingBubble = () => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 4 }}
    transition={{ duration: 0.2 }}
    className="flex items-end gap-2.5"
  >
    <AiAvatar />
    <div className="rounded-2xl rounded-bl-sm border border-violet-100 bg-violet-50 px-4 py-3 shadow-sm">
      <div className="flex h-4 items-center gap-1.5">
        {[0, 0.18, 0.36].map((delay, index) => (
          <motion.span
            key={index}
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 0.85, delay, ease: 'easeInOut' }}
            className="inline-block h-2 w-2 rounded-full bg-violet-400"
          />
        ))}
      </div>
    </div>
  </motion.div>
);

const isRefusalMessage = (message = '') =>
  message.includes('spécialisé') && message.includes('psychologie') ||
  message.includes('specialized') && message.includes('psychology') ||
  message.includes('متخصص') && message.includes('النفس');

const MessageBubble = ({ sender, message }) => {
  const isAi = sender === 'ai';
  const isRefusal = isAi && isRefusalMessage(message);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, x: isAi ? -8 : 8 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className={`flex items-end gap-2.5 ${isAi ? '' : 'flex-row-reverse'}`}
    >
      {isAi && <AiAvatar />}
      {isRefusal ? (
        <div className="max-w-[78%] rounded-2xl rounded-bl-sm border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed shadow-sm">
          <div className="mb-1.5 flex items-center gap-1.5">
            <XCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span className="font-semibold text-red-600">Hors sujet</span>
          </div>
          {message.split('\n').map((line, i) =>
            line.startsWith('👨‍⚕️') ? (
              <p key={i} className="mt-2 rounded-lg border border-red-100 bg-white px-3 py-1.5 text-xs font-medium text-red-700">
                {line}
              </p>
            ) : (
              <p key={i} className="text-gray-700">{line}</p>
            )
          )}
        </div>
      ) : (
        <div
          className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
            isAi
              ? 'rounded-bl-sm border border-violet-100 bg-violet-50 text-gray-800'
              : 'rounded-br-sm bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-violet-200'
          }`}
        >
          {message}
        </div>
      )}
    </motion.div>
  );
};

const PsyChat = ({ sessionId, greeting, liveEmotion }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const { isListening, transcript, startListening, stopListening, speak } = useSpeech();

  const showSuggestions = messages.length <= 1 && !loading;

  useEffect(() => {
    if (greeting) setMessages([{ sender: 'ai', message: greeting }]);
  }, [greeting]);

  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const updatedMessages = [...messages, { sender: 'user', message: trimmed }];
    const enrichedMessage = buildEmotionPrompt(trimmed, liveEmotion);

    setMessages(updatedMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const history = updatedMessages
        .slice(1)
        .map((message) => ({
          role: message.sender === 'ai' ? 'assistant' : 'user',
          content: message.message,
        }));

      const reply = await sendPsychologueMessage(sessionId, enrichedMessage, history);
      setMessages((prev) => [...prev, { sender: 'ai', message: reply }]);
      speak(reply);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        setError('Session expiree - veuillez vous reconnecter.');
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      setInput('');
      startListening();
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/30 shadow-2xl shadow-black/20">
      <div className="flex shrink-0 items-center gap-3 bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-4">
        <motion.div
          animate={{ boxShadow: ['0 0 0px #fff', '0 0 16px rgba(255,255,255,0.4)', '0 0 0px #fff'] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-sm"
        >
          <Brain className="h-5 w-5 text-white" />
        </motion.div>

        <div className="flex-1">
          <p className="text-sm font-bold leading-tight text-white">Assistant Psychologue</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/70">
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"
            />
            En ligne - Pret a vous ecouter
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.1, backgroundColor: 'rgba(255,255,255,0.2)' }}
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            const last = [...messages].reverse().find((message) => message.sender === 'ai');
            if (last) speak(last.message);
          }}
          className="rounded-xl p-2 text-white/70 transition-colors hover:text-white"
          title="Repeter le dernier message"
        >
          <Volume2 className="h-4 w-4" />
        </motion.button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-white/10 px-5 py-5 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.map((message, index) => (
            <MessageBubble key={index} sender={message.sender} message={message.message} />
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {loading && <TypingBubble key="typing" />}
        </AnimatePresence>

        <AnimatePresence>
          {showSuggestions && (
            <motion.div
              key="chips"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ delay: 0.5 }}
              className="pl-10 pt-1"
            >
              <div className="mb-2.5 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-violet-400" />
                <span className="text-xs font-medium text-violet-500">Suggestions pour commencer</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((suggestion, index) => (
                  <motion.button
                    key={suggestion.label}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.56 + index * 0.08, type: 'spring', stiffness: 280, damping: 24 }}
                    whileHover={{
                      scale: 1.05,
                      y: -2,
                      boxShadow: '0 6px 20px rgba(124,58,237,0.18)',
                    }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => sendMessage(suggestion.label)}
                    disabled={loading}
                    className="flex items-center gap-1.5 rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-medium text-violet-700 shadow-sm transition-all hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>{suggestion.emoji}</span> {suggestion.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            key="err"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="shrink-0 px-4 pb-2"
          >
            <Alert type="error" message={error} onClose={() => setError('')} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isListening && (
          <motion.div
            key="listening"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="shrink-0 px-4 pb-2"
          >
            <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5">
              <motion.div
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ repeat: Infinity, duration: 0.9 }}
                className="h-2 w-2 shrink-0 rounded-full bg-red-500"
              />
              <span className="flex-1 truncate text-xs font-medium text-red-600">
                {transcript || 'Ecoute en cours...'}
              </span>
              <span className="shrink-0 text-xs text-red-400">Entree pour envoyer</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex shrink-0 items-center gap-2.5 border-t border-white/40 bg-white/70 px-4 py-3.5 backdrop-blur-sm"
      >
        <div className="relative shrink-0">
          {isListening && (
            <motion.span
              animate={{ scale: [1, 1.9, 1], opacity: [0.45, 0, 0.45] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
              className="pointer-events-none absolute inset-0 rounded-full bg-red-400"
            />
          )}
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={toggleMic}
            title={isListening ? 'Arreter' : 'Parler'}
            className={`relative rounded-full p-2.5 transition-all ${
              isListening
                ? 'bg-red-500 text-white shadow-lg shadow-red-200'
                : 'border border-gray-200 bg-gray-100 text-gray-500 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600'
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </motion.button>
        </div>

        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ecrivez votre message..."
          disabled={loading}
          className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 transition-all focus:border-transparent focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 disabled:opacity-50"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
        />

        <motion.button
          type="submit"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          disabled={!input.trim() || loading}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200 transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35"
        >
          {loading ? <Spinner size="sm" color="border-white" /> : <Send className="h-4 w-4" />}
        </motion.button>
      </form>
    </div>
  );
};

export default PsyChat;
