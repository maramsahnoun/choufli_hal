import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Stethoscope, ArrowLeft, AlertCircle, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import MainLayout from '../../layouts/MainLayout';
import ChatInterface from '../../components/generaliste/ChatInterface';
import PDFUpload from '../../components/generaliste/PDFUpload';
import Spinner from '../../components/ui/Spinner';
import { useSession } from '../../context/SessionContext';
import bgImage from '../../image/generaliste.png';

/* ── Background ── */
const Background = () => (
  <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
    <motion.div
      initial={{ scale: 1.05, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 1.6, ease: 'easeOut' }}
      className="absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: `url(${bgImage})` }}
    />
    {/* Teinte bleue médicale */}
    <div className="absolute inset-0" style={{ background: 'rgba(30,64,175,0.30)' }} />
    {/* Vignette */}
    <div
      className="absolute inset-0"
      style={{ background: 'radial-gradient(ellipse 75% 80% at 50% 52%, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.45) 100%)' }}
    />
    {/* Lueur top */}
    <div
      className="absolute top-0 left-0 right-0 h-40"
      style={{ background: 'linear-gradient(to bottom, rgba(96,165,250,0.25) 0%, transparent 100%)' }}
    />
  </div>
);

const GeneralistePage = () => {
  const navigate = useNavigate();
  const { initSession } = useSession();
  const [sessionId, setSessionId]     = useState(null);
  const [initLoading, setInitLoading] = useState(true);
  const [initError, setInitError]     = useState(null);
  const started = useRef(false);

  const start = () => {
    setInitLoading(true);
    setInitError(null);
    initSession('generaliste')
      .then((id) => setSessionId(id))
      .catch((err) => setInitError(err?.response?.data?.detail || err?.message || 'Erreur lors du démarrage'))
      .finally(() => setInitLoading(false));
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start();
  }, []);


  /* ── Loading ── */
  if (initLoading) {
    return (
      <MainLayout noBg>
        <Background />
        <div className="flex flex-col items-center justify-center h-72 gap-5">
          <motion.div
            animate={{ boxShadow: ['0 0 0px #3b82f6','0 0 36px #3b82f645','0 0 0px #3b82f6'] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
            className="relative w-[72px] h-[72px] bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl"
          >
            <Stethoscope className="w-9 h-9 text-white" />
            <motion.span
              animate={{ scale: [1, 1.65, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="absolute inset-0 rounded-2xl border-2 border-blue-400"
            />
          </motion.div>
          <Spinner size="lg" color="border-blue-400" />
          <p className="text-sm font-medium text-white/80">Connexion à votre médecin IA…</p>
        </div>
      </MainLayout>
    );
  }

  /* ── Error ── */
  if (initError) {
    return (
      <MainLayout noBg>
        <Background />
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
              onClick={() => { started.current = false; start(); }}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-medium shadow-md shadow-blue-200"
            ><RefreshCw className="w-4 h-4" /> Réessayer</motion.button>
          </div>
        </motion.div>
      </MainLayout>
    );
  }

  /* ── Main ── */
  return (
    <MainLayout noBg noScroll>
      <Background />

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

          <motion.div
            animate={{ boxShadow: ['0 0 0px #60a5fa','0 0 26px #60a5fa70','0 0 0px #60a5fa'] }}
            transition={{ repeat: Infinity, duration: 3.5 }}
            className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl"
          >
            <Stethoscope className="w-6 h-6 text-white" />
          </motion.div>

          <div>
            <h1 className="text-xl font-bold text-white leading-tight drop-shadow">Médecin Généraliste IA</h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Sparkles className="w-3 h-3 text-blue-300" />
              <span className="text-xs text-white/60">Chat médical · Analyse de documents PDF</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-xs font-medium text-white"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-300" />
              Données sécurisées
            </motion.div>

            <motion.div
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.45, type: 'spring', stiffness: 280, damping: 22 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/60 backdrop-blur-sm border border-emerald-500/40 text-xs font-semibold text-emerald-300"
            >
              <motion.span
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
                className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block"
              />
              Session active
            </motion.div>
          </div>
        </div>

        {/* ── Content : PDF gauche + Chat droite ── */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-5 gap-4">

          {/* PDF upload panel */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-2 bg-white/82 backdrop-blur-2xl rounded-2xl border border-white/50 shadow-2xl shadow-black/20 overflow-hidden"
          >
            <PDFUpload sessionId={sessionId} />
          </motion.div>

          {/* Chat panel */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 flex flex-col min-h-[400px]"
          >
            <ChatInterface sessionId={sessionId} />
          </motion.div>

        </div>
      </motion.div>
    </MainLayout>
  );
};

export default GeneralistePage;
