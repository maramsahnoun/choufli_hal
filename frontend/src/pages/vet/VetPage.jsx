import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, AlertCircle, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import MainLayout from '../../layouts/MainLayout';
import VetChat from '../../components/vet/VetChat';
import ImageUpload from '../../components/vet/ImageUpload';
import Spinner from '../../components/ui/Spinner';
import { useSession } from '../../context/SessionContext';
import { selectAnimal } from '../../services/vetService';
import bgImage from '../../image/vet.png';

const ANIMALS = [
  { id: 'cat', label: 'Chat',  emoji: '🐱', module: 'vet_cat' },
  { id: 'dog', label: 'Chien', emoji: '🐶', module: 'vet_dog' },
];

/* ── Background avec image ── */
const Background = ({ animal }) => (
  <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
    <motion.div
      initial={{ scale: 1.05, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 1.6, ease: 'easeOut' }}
      className="absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: `url(${bgImage})` }}
    />
    {/* Teinte selon animal */}
    <motion.div
      animate={{ background: animal === 'cat'
        ? 'rgba(14,165,233,0.22)'
        : 'rgba(37,99,235,0.22)'
      }}
      transition={{ duration: 0.6 }}
      className="absolute inset-0"
    />
    {/* Vignette */}
    <div
      className="absolute inset-0"
      style={{
        background: 'radial-gradient(ellipse 75% 80% at 50% 52%, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.45) 100%)',
      }}
    />
    {/* Lueur top */}
    <motion.div
      animate={{ background: animal === 'cat'
        ? 'linear-gradient(to bottom, rgba(56,189,248,0.2) 0%, transparent 100%)'
        : 'linear-gradient(to bottom, rgba(96,165,250,0.2) 0%, transparent 100%)'
      }}
      transition={{ duration: 0.6 }}
      className="absolute top-0 left-0 right-0 h-40"
    />
  </div>
);

const VetPage = () => {
  const navigate = useNavigate();
  const { initSession } = useSession();
  const [animal, setAnimal]           = useState('cat');
  const [sessionId, setSessionId]     = useState(null);
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError]     = useState(null);
  const [imageAnalysis, setImageAnalysis] = useState(null);
  const startedRef = useRef({});

  const current = ANIMALS.find((a) => a.id === animal);

  const startSession = async (animalId) => {
    const cfg = ANIMALS.find((a) => a.id === animalId);
    if (startedRef.current[cfg.module]) return;
    startedRef.current[cfg.module] = true;
    setInitLoading(true);
    setInitError(null);
    setSessionId(null);
    setImageAnalysis(null);
    try {
      const id = await initSession(cfg.module);
      try { await selectAnimal({ session_id: id, animal: animalId }); } catch (_) {}
      setSessionId(id);
    } catch (err) {
      setInitError(err?.response?.data?.detail || err?.message || 'Erreur lors du démarrage');
      startedRef.current[cfg.module] = false;
    } finally {
      setInitLoading(false);
    }
  };

  useEffect(() => { startSession('cat'); }, []);

  const handleSwitch = (animalId) => {
    if (animalId === animal) return;
    setAnimal(animalId);
    setImageAnalysis(null);
    startSession(animalId);
  };

  const isCat = animal === 'cat';

  /* ── Loading ── */
  if (initLoading) {
    return (
      <MainLayout noBg>
        <Background animal={animal} />
        <div className="flex flex-col items-center justify-center h-72 gap-5">
          <motion.div
            animate={{ boxShadow: isCat
              ? ['0 0 0px #38bdf8','0 0 36px #38bdf845','0 0 0px #f97316']
              : ['0 0 0px #3b82f6','0 0 36px #3b82f645','0 0 0px #3b82f6']
            }}
            transition={{ repeat: Infinity, duration: 2.2 }}
            className={`relative w-[72px] h-[72px] rounded-2xl flex items-center justify-center shadow-xl ${
              isCat ? 'bg-gradient-to-br from-sky-400 to-cyan-400' : 'bg-gradient-to-br from-blue-500 to-sky-600'
            }`}
          >
            <span className="text-3xl">{current.emoji}</span>
            <motion.span
              animate={{ scale: [1, 1.65, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className={`absolute inset-0 rounded-2xl border-2 ${isCat ? 'border-sky-300' : 'border-blue-400'}`}
            />
          </motion.div>
          <Spinner size="lg" color={isCat ? 'border-sky-300' : 'border-blue-400'} />
          <p className="text-sm font-medium text-white/80">
            Connexion {current.emoji} {current.label}…
          </p>
        </div>
      </MainLayout>
    );
  }

  /* ── Error ── */
  if (initError) {
    return (
      <MainLayout noBg>
        <Background animal={animal} />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto mt-20 text-center p-8 bg-white/85 backdrop-blur-xl rounded-3xl border border-white/50 shadow-2xl"
        >
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Impossible de démarrer</h2>
          <p className="text-sm text-gray-500 mb-6">{initError}</p>
          <div className="flex gap-3 justify-center">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium"
            >Retour</motion.button>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => { startedRef.current[current.module] = false; startSession(animal); }}
              className={`flex items-center gap-2 px-5 py-2.5 text-white rounded-xl text-sm font-medium shadow-md ${
                isCat ? 'bg-gradient-to-r from-sky-400 to-cyan-400 shadow-sky-200'
                      : 'bg-gradient-to-r from-blue-500 to-sky-500 shadow-blue-200'
              }`}
            ><RefreshCw className="w-4 h-4" /> Réessayer</motion.button>
          </div>
        </motion.div>
      </MainLayout>
    );
  }

  /* ── Main ── */
  return (
    <MainLayout noBg noScroll>
      <Background animal={animal} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="max-w-6xl mx-auto flex flex-col h-full"
      >
        {/* ── Header ── */}
        <div className="flex items-center gap-3 mb-4 shrink-0 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.08, backgroundColor: 'rgba(255,255,255,0.15)' }}
            whileTap={{ scale: 0.92 }}
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>

          {/* Icon */}
          <motion.div
            animate={{ boxShadow: isCat
              ? ['0 0 0px #38bdf8','0 0 26px #38bdf870','0 0 0px #fb923c']
              : ['0 0 0px #60a5fa','0 0 26px #60a5fa70','0 0 0px #60a5fa']
            }}
            transition={{ repeat: Infinity, duration: 3.5 }}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-xl text-xl ${
              isCat ? 'bg-gradient-to-br from-sky-400 to-cyan-400'
                    : 'bg-gradient-to-br from-blue-500 to-sky-500'
            }`}
          >
            {current.emoji}
          </motion.div>

          <div>
            <h1 className="text-xl font-bold text-white leading-tight drop-shadow">Vétérinaire IA</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Sparkles className="w-3 h-3 text-sky-300" />
              <span className="text-xs text-white/60">Diagnostic dermatologique assisté par IA</span>
            </div>
          </div>

          {/* Badges */}
          <div className="ml-auto flex items-center gap-2 flex-wrap">
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-xs font-medium text-white"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Données sécurisées
            </motion.div>

            {/* Animal toggle */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-1 bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-1"
            >
              {ANIMALS.map((a) => (
                <motion.button
                  key={a.id}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSwitch(a.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    animal === a.id
                      ? a.id === 'cat'
                        ? 'bg-gradient-to-r from-sky-400 to-cyan-400 text-white shadow-lg shadow-sky-900/30'
                        : 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-lg shadow-blue-900/30'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span>{a.emoji}</span> {a.label}
                </motion.button>
              ))}
            </motion.div>

            <motion.div
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 280, damping: 22 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 backdrop-blur-sm border border-emerald-500/40 text-xs font-semibold text-emerald-300"
            >
              <motion.span
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
                className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block"
              />
              En ligne
            </motion.div>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Image upload panel */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-2 bg-white/82 backdrop-blur-2xl rounded-2xl border border-white/50 shadow-2xl shadow-black/20 p-5 overflow-y-auto"
          >
            <ImageUpload
              sessionId={sessionId}
              animal={animal}
              onAnalysisComplete={setImageAnalysis}
            />
          </motion.div>

          {/* Chat panel */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 flex flex-col min-h-[400px]"
          >
            <VetChat
              sessionId={sessionId}
              animal={animal}
              imageAnalysis={imageAnalysis}
              key={`${animal}-${sessionId}`}
            />
          </motion.div>
        </div>
      </motion.div>
    </MainLayout>
  );
};

export default VetPage;
