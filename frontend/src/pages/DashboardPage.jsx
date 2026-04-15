import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Stethoscope, PawPrint, History, CreditCard,
  ArrowRight, CalendarDays, AlertTriangle, Activity,
  HeartPulse, Sparkles, FileText, Zap, TrendingUp,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { isSubscriptionValid, formatDateShort } from '../utils/helpers';
import { getUserSessions } from '../services/userService';
import SubscriptionProgress from '../components/shared/SubscriptionProgress';

/* ─────────────────────────────────────────────
   Module illustrations (inline SVG decorations)
───────────────────────────────────────────── */
const PsyIllustration = () => (
  <svg viewBox="0 0 80 80" className="w-20 h-20 opacity-20" fill="none">
    <circle cx="40" cy="30" r="18" stroke="#a855f7" strokeWidth="2" />
    <path d="M28 30c0-6.6 5.4-12 12-12s12 5.4 12 12" stroke="#a855f7" strokeWidth="2" strokeLinecap="round"/>
    <path d="M34 38c1.5 3 6.5 3 8 0" stroke="#a855f7" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="35" cy="30" r="2" fill="#a855f7" />
    <circle cx="45" cy="30" r="2" fill="#a855f7" />
    <path d="M40 48v10M33 55l7 5 7-5" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="40" cy="40" r="35" stroke="#a855f7" strokeWidth="0.5" strokeDasharray="4 3" />
  </svg>
);

const DocIllustration = () => (
  <svg viewBox="0 0 80 80" className="w-20 h-20 opacity-20" fill="none">
    <rect x="18" y="10" width="36" height="48" rx="4" stroke="#3b82f6" strokeWidth="2"/>
    <path d="M26 22h20M26 30h20M26 38h14" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="56" cy="56" r="14" stroke="#3b82f6" strokeWidth="2"/>
    <path d="M51 56h10M56 51v10" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const VetIllustration = () => (
  <svg viewBox="0 0 80 80" className="w-20 h-20 opacity-20" fill="none">
    <path d="M20 35c0-10 8-18 20-18s20 8 20 18c0 8-5 14-12 17v8H32v-8C25 49 20 43 20 35z" stroke="#10b981" strokeWidth="2"/>
    <path d="M35 35c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="33" cy="32" r="2" fill="#10b981"/>
    <circle cx="47" cy="32" r="2" fill="#10b981"/>
    <path d="M36 40c1 1.5 2.5 2 4 2s3-.5 4-2" stroke="#10b981" strokeWidth="2" strokeLinecap="round"/>
    <path d="M15 22c0-3 2-5 4-4s3 4 1 6" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M65 22c0-3-2-5-4-4s-3 4-1 6" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

/* ─────────────────────────────────────────────
   ECG decoration line
───────────────────────────────────────────── */
const EcgLine = () => (
  <svg viewBox="0 0 200 40" className="absolute bottom-0 left-0 w-full opacity-10" preserveAspectRatio="none">
    <polyline points="0,20 30,20 40,5 50,35 60,20 80,20 90,12 100,20 120,20 130,3 140,37 150,20 200,20"
      fill="none" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

/* ─────────────────────────────────────────────
   Module data
───────────────────────────────────────────── */
const MODULES = [
  {
    id: 'psy', label: 'Psychologue IA', icon: Brain, path: '/psy',
    tagline: 'Analyse émotionnelle en temps réel',
    description: 'Consultation psychologique confidentielle. Parlez librement à votre IA de soutien mental.',
    features: ['Reconnaissance vocale', 'Soutien émotionnel', 'Historique de séances'],
    gradient: 'from-violet-500 to-purple-600',
    glow: 'hover:shadow-violet-200/60',
    border: 'border-violet-100',
    hoverBorder: 'hover:border-violet-300',
    iconColor: 'text-violet-600',
    tag: 'Émotion · Voix',
    Illustration: PsyIllustration,
    color: '#a855f7',
  },
  {
    id: 'generaliste', label: 'Médecin Généraliste', icon: Stethoscope, path: '/generaliste',
    tagline: 'Analyse intelligente de documents médicaux',
    description: 'Obtenez des recommandations IA fiables, consultez et analysez vos PDF médicaux.',
    features: ['Analyse PDF médicaux', 'Recommandations IA', 'Chat médical'],
    gradient: 'from-blue-500 to-sky-600',
    glow: 'hover:shadow-blue-200/60',
    border: 'border-blue-100',
    hoverBorder: 'hover:border-blue-300',
    iconColor: 'text-blue-600',
    tag: 'Chat · PDF',
    Illustration: DocIllustration,
    color: '#3b82f6',
  },
  {
    id: 'vet', label: 'Vétérinaire IA', icon: PawPrint, path: '/vet',
    tagline: 'Diagnostic assisté par IA pour vos animaux',
    description: 'Analyse dermatologique par photo pour chats et chiens. IA spécialisée vétérinaire.',
    features: ['Analyse d\'images', 'Chat 🐱 & Chien 🐶', 'Diagnostic cutané'],
    gradient: 'from-emerald-500 to-teal-600',
    glow: 'hover:shadow-emerald-200/60',
    border: 'border-emerald-100',
    hoverBorder: 'hover:border-emerald-300',
    iconColor: 'text-emerald-600',
    tag: 'Photo · Diagnostic',
    Illustration: VetIllustration,
    color: '#10b981',
  },
];

/* ─────────────────────────────────────────────
   AI daily tips (rotates each render)
───────────────────────────────────────────── */
const AI_TIPS = [
  { icon: Brain,      text: 'Essayez une consultation psychologue pour évaluer votre bien-être.' },
  { icon: Stethoscope,text: 'Uploadez vos résultats d\'analyse pour un bilan IA personnalisé.' },
  { icon: PawPrint,   text: 'Photographiez la peau de votre animal pour un diagnostic rapide.' },
  { icon: TrendingUp, text: 'Votre score santé s\'améliore avec chaque consultation.' },
];

const calcScore = (count) => {
  if (count === 0) return { value: '—', color: 'text-gray-400', pct: 0 };
  const score = Math.min(100, 40 + count * 12);
  const color = score >= 80 ? 'text-emerald-500' : score >= 60 ? 'text-amber-500' : 'text-rose-500';
  return { value: String(score), color, pct: score };
};

/* ─────────────────────────────────────────────
   Animation variants
───────────────────────────────────────────── */
const fadeUp   = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } };
const stagger  = { show: { transition: { staggerChildren: 0.08 } } };
const cardVariant = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  show:   { opacity: 1, y: 0,  scale: 1,   transition: { type: 'spring', stiffness: 260, damping: 22 } },
};

/* ─────────────────────────────────────────────
   Page
───────────────────────────────────────────── */
const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const subscribed = isSubscriptionValid(user);

  const [sessions, setSessions]       = useState([]);
  const [sessionsLoaded, setLoaded]   = useState(false);
  const [tipIdx]                      = useState(() => Math.floor(Math.random() * AI_TIPS.length));

  useEffect(() => {
    getUserSessions()
      .then((d) => setSessions(Array.isArray(d) ? d : []))
      .catch(() => setSessions([]))
      .finally(() => setLoaded(true));
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  };

  const totalConsults  = sessions.length;
  const uniqueModules  = new Set(sessions.map((s) => s.module?.replace(/vet_cat|vet_dog/, 'vet'))).size;
  const score          = calcScore(totalConsults);
  const loyaltyCount   = user?.subscription_count ?? 0;
  const tip            = AI_TIPS[tipIdx];
  const TipIcon        = tip.icon;

  const daysLeft = (() => {
    if (!user?.subscription_expiry || !subscribed) return null;
    return Math.ceil((new Date(user.subscription_expiry) - new Date()) / 86400000);
  })();

  const stats = [
    { label: 'Consultations',   value: sessionsLoaded ? String(totalConsults)      : '…', icon: Activity,   gradient: 'from-blue-500 to-sky-500',      bg: 'bg-blue-50',    color: 'text-blue-600' },
    { label: 'Score santé',     value: sessionsLoaded ? score.value                : '…', icon: HeartPulse, gradient: 'from-rose-500 to-pink-500',     bg: 'bg-rose-50',    color: score.color },
    { label: 'Modules utilisés',value: sessionsLoaded ? (uniqueModules || '—')    : '…', icon: FileText,   gradient: 'from-amber-400 to-orange-500',  bg: 'bg-amber-50',   color: 'text-amber-600' },
    { label: 'Modules IA',      value: '3',                                              icon: Sparkles,   gradient: 'from-violet-500 to-purple-500', bg: 'bg-violet-50',  color: 'text-violet-600' },
  ];

  return (
    <MainLayout>
      {/* ── Animated background blobs ── */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        {/* Blob haut-droite — gris bleuté */}
        <div className="absolute -top-40 -right-40 w-[480px] h-[480px] bg-slate-300/50 rounded-full blur-3xl animate-[pulse_9s_ease-in-out_infinite]" />
        {/* Blob gauche-centre — gris zinc */}
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-zinc-300/40 rounded-full blur-3xl animate-[pulse_11s_ease-in-out_infinite_2s]" />
        {/* Blob bas-centre — gris slate clair */}
        <div className="absolute bottom-20 right-1/4 w-64 h-64 bg-gray-300/35 rounded-full blur-3xl animate-[pulse_7s_ease-in-out_infinite_1s]" />
        {/* Reflet diagonal subtil */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.6) 0%, transparent 50%, rgba(200,200,210,0.3) 100%)',
          }}
        />
      </div>

      <motion.div
        className="max-w-5xl mx-auto space-y-6"
        variants={stagger}
        initial="hidden"
        animate="show"
      >

        {/* ══════════════════════════════════════
            HERO
        ══════════════════════════════════════ */}
        <motion.div variants={fadeUp}>
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-3xl p-6 text-white shadow-2xl shadow-blue-200/40">
            {/* decorative circles */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-indigo-500/20 rounded-full translate-y-1/2" />
            <div className="absolute top-1/2 right-12 w-24 h-24 bg-blue-400/10 rounded-full -translate-y-1/2" />
            <EcgLine />

            <div className="relative flex items-start justify-between flex-wrap gap-5">
              {/* Left — user info */}
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm border-2 border-white/30 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg">
                    {user?.user_id?.charAt(0)?.toUpperCase()}
                  </div>
                  {subscribed && (
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-blue-700 animate-pulse" />
                  )}
                </div>
                <div>
                  <p className="text-blue-200 text-xs font-medium">
                    {new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
                  </p>
                  <h1 className="text-xl font-bold mt-0.5">
                    {greeting()}, {user?.user_id} 👋
                  </h1>
                  <p className="text-blue-200/80 text-xs mt-0.5">Tableau de bord médical IA</p>
                </div>
              </div>

              {/* Right — status */}
              <div className="flex flex-col items-end gap-2">
                {subscribed ? (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-semibold"
                  >
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    Abonnement actif
                  </motion.span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 bg-red-500/20 text-red-300 border border-red-400/30 px-3 py-1 rounded-full text-xs font-semibold">
                    Non abonné
                  </span>
                )}

                {user?.subscription_expiry && subscribed && (
                  <span className="text-xs text-blue-300 flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" />
                    Expire le {formatDateShort(user.subscription_expiry)}
                    {daysLeft !== null && daysLeft <= 3 && (
                      <motion.span
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="ml-1 bg-amber-400/30 text-amber-200 border border-amber-400/30 px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                      >
                        J-{daysLeft}
                      </motion.span>
                    )}
                  </span>
                )}
              </div>
            </div>

            {/* ── AI tip of the day ── */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="relative mt-5 flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-3"
            >
              <div className="w-8 h-8 bg-white/15 rounded-xl flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-yellow-300" />
              </div>
              <div>
                <p className="text-[10px] text-blue-300 font-semibold uppercase tracking-wider">IA · Recommandation du jour</p>
                <p className="text-white/90 text-sm mt-0.5 flex items-center gap-1.5">
                  <TipIcon className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                  {tip.text}
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* ══════════════════════════════════════
            SUBSCRIPTION WARNING
        ══════════════════════════════════════ */}
        <AnimatePresence>
          {!subscribed && (
            <motion.div
              variants={fadeUp}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between gap-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-amber-900">Abonnement requis</p>
                  <p className="text-xs text-amber-700">Souscrivez pour accéder aux modules médicaux IA</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/subscription')}
                className="shrink-0 flex items-center gap-2 px-4 py-2 bg-amber-600 text-white text-sm font-semibold rounded-xl hover:bg-amber-700 transition-colors shadow-md shadow-amber-300/30"
              >
                <CreditCard className="w-4 h-4" />
                S'abonner
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ══════════════════════════════════════
            STATS
        ══════════════════════════════════════ */}
        <motion.div variants={stagger} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.label}
                variants={cardVariant}
                whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(0,0,0,0.08)' }}
                className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm cursor-default"
              >
                <div className={`w-9 h-9 bg-gradient-to-br ${s.gradient} rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* ══════════════════════════════════════
            MODULES
        ══════════════════════════════════════ */}
        <motion.div variants={fadeUp}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Modules disponibles</h2>
            <span className="text-xs text-gray-400 bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">3 modules IA</span>
          </div>

          <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              const { Illustration } = mod;
              return (
                <motion.button
                  key={mod.id}
                  variants={cardVariant}
                  whileHover={{ y: -6, boxShadow: `0 20px 48px ${mod.color}33` }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => subscribed ? navigate(mod.path) : navigate('/subscription')}
                  className={`
                    group relative text-left bg-white rounded-2xl border-2 ${mod.border} ${mod.hoverBorder}
                    p-5 overflow-hidden transition-colors duration-200 focus:outline-none
                  `}
                >
                  {/* Illustration background */}
                  <div className="absolute top-2 right-2 pointer-events-none">
                    <Illustration />
                  </div>

                  {/* Top gradient strip */}
                  <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${mod.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                  {/* Icon */}
                  <div className={`relative w-12 h-12 bg-gradient-to-br ${mod.gradient} rounded-xl flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>

                  {/* Labels */}
                  <div className="relative">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-bold text-gray-900 text-base">{mod.label}</h3>
                      {!subscribed && (
                        <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100 shrink-0 ml-1">
                          Abonnement
                        </span>
                      )}
                    </div>

                    <p className={`text-xs font-semibold ${mod.iconColor} mb-1.5`}>{mod.tagline}</p>
                    <p className="text-xs text-gray-500 leading-relaxed mb-3">{mod.description}</p>

                    {/* Feature chips */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {mod.features.map((f) => (
                        <span key={f} className="text-[10px] text-gray-500 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-full">
                          {f}
                        </span>
                      ))}
                    </div>

                    <div className={`flex items-center gap-2 text-sm font-semibold ${mod.iconColor} group-hover:gap-3 transition-all`}>
                      {subscribed ? 'Démarrer la consultation' : "S'abonner pour accéder"}
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* ══════════════════════════════════════
            BOTTOM: LOYALTY + QUICK LINKS
        ══════════════════════════════════════ */}
        <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">

          {/* Loyalty */}
          <SubscriptionProgress count={loyaltyCount} />

          {/* Quick links */}
          <div className="flex flex-col gap-3">
            {[
              {
                label: 'Historique',
                desc: sessionsLoaded
                  ? `${totalConsults} consultation${totalConsults !== 1 ? 's' : ''} enregistrée${totalConsults !== 1 ? 's' : ''}`
                  : '…',
                icon: History,
                path: '/history',
                gradient: 'from-gray-400 to-slate-500',
                bg: 'bg-gray-50',
                color: 'text-gray-600',
              },
              {
                label: 'Abonnement',
                desc: subscribed
                  ? daysLeft !== null
                    ? `Expire dans ${daysLeft} jour${daysLeft !== 1 ? 's' : ''}`
                    : 'Gérer mon abonnement'
                  : 'Choisir un plan',
                icon: CreditCard,
                path: '/subscription',
                gradient: daysLeft !== null && daysLeft <= 3 ? 'from-amber-400 to-orange-500' : 'from-blue-500 to-indigo-500',
                bg: daysLeft !== null && daysLeft <= 3 ? 'bg-amber-50' : 'bg-blue-50',
                color: daysLeft !== null && daysLeft <= 3 ? 'text-amber-600' : 'text-blue-600',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.label}
                  whileHover={{ x: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.07)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(item.path)}
                  className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 transition-colors hover:border-gray-200"
                >
                  <div className={`w-10 h-10 bg-gradient-to-br ${item.gradient} rounded-xl flex items-center justify-center shrink-0 shadow-sm`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="text-left flex-1">
                    <p className="font-semibold text-gray-900 text-sm">{item.label}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </motion.button>
              );
            })}
          </div>
        </motion.div>

      </motion.div>
    </MainLayout>
  );
};

export default DashboardPage;
