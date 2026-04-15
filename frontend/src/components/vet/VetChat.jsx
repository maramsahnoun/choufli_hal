import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Sparkles, XCircle } from 'lucide-react';
import Spinner from '../ui/Spinner';
import Alert from '../ui/Alert';
import { chatVet } from '../../services/vetService';
import { getErrorMessage } from '../../utils/helpers';

const getWelcome = (animal) =>
  animal === 'cat'
    ? "Bonjour ! Je suis votre veterinaire IA specialise pour les chats 🐱. Decrivez les symptomes de votre felin et je ferai de mon mieux pour vous aider."
    : "Bonjour ! Je suis votre veterinaire IA specialise pour les chiens 🐶. Envoyez une image si vous en avez une, puis decrivez les symptomes pour que nous affinions ensemble le diagnostic.";

const getQuickQuestions = (animal) =>
  animal === 'cat'
    ? [
        { label: 'Ne mange plus', emoji: '🍽️' },
        { label: 'Se gratte beaucoup', emoji: '🐾' },
        { label: 'A des boutons', emoji: '🔴' },
        { label: 'Vomit souvent', emoji: '🤢' },
      ]
    : [
        { label: 'Boite en marchant', emoji: '🦴' },
        { label: 'Se gratte beaucoup', emoji: '🐾' },
        { label: 'A des plaques', emoji: '🔴' },
        { label: 'A de la fievre', emoji: '🌡️' },
      ];

const isRefusalMessage = (message = '') =>
  message.includes('spécialisé uniquement') || message.includes('specialise uniquement') ||
  message.includes('hors-sujet-image');

const isInvalidImage = (prediction = '') =>
  prediction.toLowerCase().includes('non valide');

const buildInvalidImageMessage = (animal) => {
  const petLabel = animal === 'cat' ? 'chat 🐱' : 'chien 🐶';
  return (
    `Je suis un assistant vétérinaire spécialisé dans la santé des ${petLabel}. ` +
    `L'image soumise semble être celle d'une personne — ce n'est pas mon domaine de compétence.\n` +
    `👨‍⚕️ Spécialiste recommandé : Médecin généraliste ou dermatologue 🏥\n` +
    `hors-sujet-image`
  );
};

const isHealthyPrediction = (prediction = '') => {
  const normalized = prediction.toLowerCase();
  return normalized.includes('sain') || normalized.includes('saine') || normalized.includes('healthy');
};

const buildImageFollowUp = (animal, analysis) => {
  if (!analysis?.prediction) return null;

  const petLabel = animal === 'cat' ? 'chat' : 'chien';
  const confidence = analysis.confidence != null
    ? ` avec une confiance de ${Math.round(analysis.confidence * 100)}%`
    : '';

  if (isHealthyPrediction(analysis.prediction)) {
    return `J'ai analyse la photo de votre ${petLabel}. L'image suggere qu'il est plutot en bon etat (${analysis.prediction})${confidence}. Si vous observez quand meme un probleme, dites-moi les symptomes exacts comme demangeaisons, perte d'appetit, fatigue, vomissements ou changement de comportement.`;
  }

  return `J'ai analyse la photo de votre ${petLabel}. Ton ${petLabel} est probablement malade (${analysis.prediction})${confidence}. Pour trouver la maladie exacte, quels symptomes observes-tu en plus : rougeur, demangeaisons, perte de poils, douleur, fievre, vomissements ou changement de comportement ?`;
};

const buildImageContextPrompt = (animal, analysis) => {
  if (!analysis?.prediction) return null;

  const petLabel = animal === 'cat' ? 'chat' : 'chien';
  const statusText = isHealthyPrediction(analysis.prediction)
    ? `Le ${petLabel} semble globalement sain`
    : `Le ${petLabel} semble malade`;
  const confidenceText = analysis.confidence != null
    ? `${Math.round(analysis.confidence * 100)}%`
    : 'non disponible';
  const recommendationText = analysis.recommendation || 'Aucune recommandation supplementaire fournie';

  return [
    `Contexte d'analyse d'image pour un ${petLabel}.`,
    `Statut detecte: ${statusText}.`,
    `Prediction image: ${analysis.prediction}.`,
    `Confiance: ${confidenceText}.`,
    `Recommendation image: ${recommendationText}.`,
    `Reponds directement a l'utilisateur en francais.`,
    `Commence par resumer brievement l'etat du ${petLabel}, puis pose 1 ou 2 questions precises sur les symptomes pour comprendre la cause et affiner le diagnostic.`,
  ].join(' ');
};

const AiAvatar = ({ animal }) => (
  <div
    className={`h-8 w-8 shrink-0 rounded-full text-base shadow-md flex items-center justify-center ${
      animal === 'cat'
        ? 'bg-gradient-to-br from-sky-400 to-cyan-400 shadow-sky-200'
        : 'bg-gradient-to-br from-blue-500 to-sky-500 shadow-blue-200'
    }`}
  >
    {animal === 'cat' ? '🐱' : '🐶'}
  </div>
);

const TypingBubble = ({ animal }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 4 }}
    className="flex items-end gap-2.5"
  >
    <AiAvatar animal={animal} />
    <div
      className={`rounded-2xl rounded-bl-sm border px-4 py-3 shadow-sm ${
        animal === 'cat' ? 'border-sky-100 bg-sky-50' : 'border-blue-100 bg-blue-50'
      }`}
    >
      <div className="flex h-4 items-center gap-1.5">
        {[0, 0.18, 0.36].map((delay, index) => (
          <motion.span
            key={index}
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 0.85, delay, ease: 'easeInOut' }}
            className={`inline-block h-2 w-2 rounded-full ${
              animal === 'cat' ? 'bg-sky-400' : 'bg-blue-400'
            }`}
          />
        ))}
      </div>
    </div>
  </motion.div>
);

const MessageBubble = ({ sender, message, animal }) => {
  const isAi = sender === 'ai';
  const isRefusal = isAi && isRefusalMessage(message);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, x: isAi ? -8 : 8 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className={`flex items-end gap-2.5 ${isAi ? '' : 'flex-row-reverse'}`}
    >
      {isAi && <AiAvatar animal={animal} />}
      {isRefusal ? (
        <div className="max-w-[78%] rounded-2xl rounded-bl-sm border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed shadow-sm">
          <div className="mb-1.5 flex items-center gap-1.5">
            <XCircle className="h-4 w-4 shrink-0 text-red-500" />
            <span className="font-semibold text-red-600">Hors sujet</span>
          </div>
          {message.split('\n').filter(line => line !== 'hors-sujet-image').map((line, i) =>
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
              ? animal === 'cat'
                ? 'rounded-bl-sm border border-sky-100 bg-sky-50 text-gray-800'
                : 'rounded-bl-sm border border-blue-100 bg-blue-50 text-gray-800'
              : animal === 'cat'
                ? 'rounded-br-sm bg-gradient-to-br from-sky-400 to-cyan-400 text-white shadow-sky-200'
                : 'rounded-br-sm bg-gradient-to-br from-blue-500 to-sky-500 text-white shadow-blue-200'
          }`}
        >
          {message}
        </div>
      )}
    </motion.div>
  );
};

const VetChat = ({ sessionId, animal, imageAnalysis = null }) => {
  const [messages, setMessages] = useState([{ sender: 'ai', message: getWelcome(animal) }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const lastAnalysisRef = useRef(null);
  const messagesRef = useRef(messages);

  const showSuggestions = messages.length <= 1 && !loading;
  const isCat = animal === 'cat';
  const hasImageContext = Boolean(imageAnalysis?.prediction);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    if (!imageAnalysis?.analyzedAt) {
      lastAnalysisRef.current = null;
      return;
    }
    if (lastAnalysisRef.current === imageAnalysis.analyzedAt) return;

    lastAnalysisRef.current = imageAnalysis.analyzedAt;

    // Image invalide (personne détectée) → message hors sujet direct, sans appel API
    if (isInvalidImage(imageAnalysis.prediction)) {
      setMessages((prev) => [...prev, { sender: 'ai', message: buildInvalidImageMessage(animal) }]);
      return;
    }

    const prompt = buildImageContextPrompt(animal, imageAnalysis);
    if (!prompt || !sessionId) return;

    let cancelled = false;

    const requestFollowUp = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await chatVet({
          session_id: sessionId,
          message: prompt,
          animal,
          history: messagesRef.current,
        });
        if (cancelled) return;
        setMessages((prev) => [...prev, { sender: 'ai', message: data.reply || buildImageFollowUp(animal, imageAnalysis) }]);
      } catch (err) {
        if (cancelled) return;
        const fallback = buildImageFollowUp(animal, imageAnalysis);
        if (fallback) {
          setMessages((prev) => [...prev, { sender: 'ai', message: fallback }]);
        }
        setError(getErrorMessage(err));
      } finally {
        if (cancelled) return;
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    };

    requestFollowUp();

    return () => {
      cancelled = true;
    };
  }, [animal, imageAnalysis, sessionId]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || !sessionId || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', message: trimmed }]);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const data = await chatVet({
        session_id: sessionId,
        message: trimmed,
        animal,
        history: messages,
      });
      setMessages((prev) => [...prev, { sender: 'ai', message: data.reply }]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/30 shadow-2xl shadow-black/20">
      <div
        className={`flex shrink-0 items-center gap-3 px-5 py-4 ${
          isCat ? 'bg-gradient-to-r from-sky-400 to-cyan-400' : 'bg-gradient-to-r from-blue-500 to-sky-600'
        }`}
      >
        <motion.div
          animate={{ boxShadow: ['0 0 0px #fff', '0 0 14px rgba(255,255,255,0.4)', '0 0 0px #fff'] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/20 text-xl backdrop-blur-sm"
        >
          {isCat ? '🐱' : '🐶'}
        </motion.div>
        <div className="flex-1">
          <p className="text-sm font-bold leading-tight text-white">Veterinaire IA - {isCat ? 'Chat' : 'Chien'}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/70">
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300"
            />
            En ligne - Pret a vous aider
          </p>
        </div>
        {hasImageContext && (
          <div className="rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/90">
            Image analysee
          </div>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-white/10 px-5 py-5 scroll-smooth">
        <AnimatePresence initial={false}>
          {messages.map((msg, index) => (
            <MessageBubble key={index} sender={msg.sender} message={msg.message} animal={animal} />
          ))}
        </AnimatePresence>

        <AnimatePresence>{loading && <TypingBubble key="typing" animal={animal} />}</AnimatePresence>

        <AnimatePresence>
          {showSuggestions && (
            <motion.div
              key="chips"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5 }}
              className="pl-10 pt-1"
            >
              <div className="mb-2.5 flex items-center gap-1.5">
                <Sparkles className={`h-3 w-3 ${isCat ? 'text-sky-400' : 'text-blue-400'}`} />
                <span className={`text-xs font-medium ${isCat ? 'text-sky-500' : 'text-blue-500'}`}>
                  Symptomes frequents
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {getQuickQuestions(animal).map((question, index) => (
                  <motion.button
                    key={question.label}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.56 + index * 0.08, type: 'spring', stiffness: 280, damping: 24 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => sendMessage(question.label)}
                    disabled={!sessionId || loading}
                    className={`flex items-center gap-1.5 rounded-full border bg-white px-3.5 py-2 text-xs font-medium shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                      isCat
                        ? 'border-sky-200 text-sky-700 hover:border-sky-300 hover:bg-sky-50'
                        : 'border-blue-200 text-blue-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    <span>{question.emoji}</span> {question.label}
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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex shrink-0 items-center gap-2.5 border-t border-white/40 bg-white/60 px-4 py-3.5 backdrop-blur-sm"
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            sessionId
              ? hasImageContext
                ? 'Ajoutez les symptomes pour affiner le diagnostic...'
                : `Symptomes de votre ${isCat ? 'chat' : 'chien'}...`
              : 'Demarrage en cours...'
          }
          disabled={!sessionId || loading}
          className={`flex-1 rounded-full border bg-white px-5 py-2.5 text-sm text-gray-800 placeholder:text-gray-400 transition-all focus:border-transparent focus:outline-none focus:ring-2 disabled:opacity-50 ${
            isCat ? 'border-sky-200 focus:ring-sky-400' : 'border-blue-200 focus:ring-blue-400'
          }`}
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
          disabled={!input.trim() || loading || !sessionId}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-all disabled:cursor-not-allowed disabled:opacity-35 ${
            isCat
              ? 'bg-gradient-to-br from-sky-400 to-cyan-400 shadow-orange-200'
              : 'bg-gradient-to-br from-blue-500 to-sky-500 shadow-blue-200'
          }`}
        >
          {loading ? <Spinner size="sm" color="border-white" /> : <Send className="h-4 w-4" />}
        </motion.button>
      </form>
    </div>
  );
};

export default VetChat;
