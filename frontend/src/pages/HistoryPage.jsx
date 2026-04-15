import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History, Brain, Stethoscope, PawPrint,
  ChevronRight, MessageSquare, Loader,
  Search, Filter, X, CalendarDays, Clock, Trash2,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import { getUserSessions } from '../services/userService';
import { getSessionHistory, deleteSession } from '../services/sessionService';
import { formatDate, getModuleLabel } from '../utils/helpers';
import Alert from '../components/ui/Alert';
import Modal from '../components/ui/Modal';
import ChatMessage from '../components/shared/ChatMessage';

const MODULE_CFG = {
  psy: { icon: Brain, bg: 'bg-violet-50', iconColor: 'text-violet-600', gradient: 'from-violet-500 to-purple-600', dot: 'bg-violet-400' },
  generaliste: { icon: Stethoscope, bg: 'bg-blue-50', iconColor: 'text-blue-600', gradient: 'from-blue-500 to-sky-600', dot: 'bg-blue-400' },
  vet: { icon: PawPrint, bg: 'bg-emerald-50', iconColor: 'text-emerald-600', gradient: 'from-emerald-500 to-teal-600', dot: 'bg-emerald-400' },
  vet_cat: { icon: PawPrint, bg: 'bg-orange-50', iconColor: 'text-orange-500', gradient: 'from-orange-400 to-amber-500', dot: 'bg-orange-400' },
  vet_dog: { icon: PawPrint, bg: 'bg-sky-50', iconColor: 'text-sky-500', gradient: 'from-sky-400 to-cyan-500', dot: 'bg-sky-400' },
};

const FILTER_TYPES = [
  { id: 'all', label: 'Tout', emoji: '📋' },
  { id: 'psy', label: 'Psychologue', emoji: '🧠' },
  { id: 'generaliste', label: 'Généraliste', emoji: '🩺' },
  { id: 'vet_cat', label: 'Chat', emoji: '🐱' },
  { id: 'vet_dog', label: 'Chien', emoji: '🐶' },
];

const stagger = { show: { transition: { staggerChildren: 0.06 } } };
const cardVariant = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22 } },
};

const HistoryPage = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [sessionToDelete, setSessionToDelete] = useState(null);

  useEffect(() => {
    getUserSessions()
      .then((d) => setSessions(Array.isArray(d) ? d : []))
      .catch(() => setError("Impossible de charger l'historique."))
      .finally(() => setLoading(false));
  }, []);

  const openSession = async (session) => {
    setSelectedSession(session);
    setLoadingMessages(true);
    setMessages([]);
    try {
      const data = await getSessionHistory(session.session_id);
      setMessages(data);
    } catch {
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const confirmDelete = async () => {
    if (!sessionToDelete) return;
    try {
      await deleteSession(sessionToDelete);
      setSessions((prev) => prev.filter(s => s.session_id !== sessionToDelete));

      // If we deleted the currently opened session, close the messages modal
      if (selectedSession?.session_id === sessionToDelete) {
        setSelectedSession(null);
        setMessages([]);
      }
    } catch {
      setError("Impossible de supprimer la session.");
    } finally {
      setSessionToDelete(null);
    }
  };

  const filtered = sessions.filter((s) => {
    const typeMatch = filterType === 'all' || s.module === filterType;
    const searchMatch = !search || getModuleLabel(s.module).toLowerCase().includes(search.toLowerCase());
    return typeMatch && searchMatch;
  });

  const grouped = filtered.reduce((acc, s) => {
    const date = new Date(s.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    (acc[date] ??= []).push(s);
    return acc;
  }, {});

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto space-y-5">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="w-11 h-11 bg-gradient-to-br from-slate-500 to-gray-600 rounded-2xl flex items-center justify-center shadow-md shadow-gray-200">
            <History className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Historique</h1>
            <p className="text-sm text-gray-500">
              {loading ? '…' : `${sessions.length} consultation${sessions.length !== 1 ? 's' : ''} enregistrée${sessions.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </motion.div>

        {error && <Alert type="error" message={error} />}

        {/* ── Filter bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3"
        >
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un module..."
              className="w-full pl-9 pr-9 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
            />
            <AnimatePresence>
              {search && (
                <motion.button
                  initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Type chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            {FILTER_TYPES.map((f) => (
              <motion.button
                key={f.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setFilterType(f.id)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-all ${filterType === f.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                {f.emoji} {f.label}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* ── Loading ── */}
        {loading && (
          <div className="flex flex-col items-center justify-center h-48 gap-3 text-gray-400">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              <Loader className="w-7 h-7 text-blue-500" />
            </motion.div>
            <p className="text-sm">Chargement de l'historique…</p>
          </div>
        )}

        {/* ── Empty state ── */}
        <AnimatePresence>
          {!loading && filtered.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm"
            >
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <History className="w-8 h-8 text-gray-300" />
              </div>
              <p className="font-semibold text-gray-700">
                {sessions.length === 0 ? 'Aucune consultation pour le moment' : 'Aucun résultat'}
              </p>
              <p className="text-sm text-gray-400 mt-1 mb-5">
                {sessions.length === 0 ? 'Vos consultations apparaîtront ici' : 'Modifiez vos filtres de recherche'}
              </p>
              {sessions.length === 0 && (
                <motion.button
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/dashboard')}
                  className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-200 hover:opacity-90 transition-opacity"
                >
                  Démarrer une consultation →
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Sessions grouped by date ── */}
        {!loading && Object.entries(grouped).map(([date, items]) => (
          <motion.div
            key={date}
            variants={stagger}
            initial="hidden"
            animate="show"
            className="space-y-2"
          >
            {/* Date header */}
            <div className="flex items-center gap-2 mb-3">
              <CalendarDays className="w-3.5 h-3.5 text-gray-400" />
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{date}</p>
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-300">{items.length} séance{items.length > 1 ? 's' : ''}</span>
            </div>

            {items.map((session) => {
              const cfg = MODULE_CFG[session.module] || MODULE_CFG.generaliste;
              const Icon = cfg.icon;

              return (
                <motion.button
                  key={session.session_id}
                  variants={cardVariant}
                  whileHover={{ x: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.07)' }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => openSession(session)}
                  className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 transition-colors text-left"
                >
                  {/* Gradient icon */}
                  <div className={`w-11 h-11 bg-gradient-to-br ${cfg.gradient} rounded-xl flex items-center justify-center shrink-0 shadow-sm`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm">{getModuleLabel(session.module)}</p>
                    <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(session.created_at)}
                    </p>
                  </div>

                  {/* Right */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.15, color: '#ef4444' }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSessionToDelete(session.session_id);
                      }}
                      className="p-2 text-gray-300 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                      title="Supprimer cette consultation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                    <ChevronRight className="w-4 h-4 text-gray-300 pointer-events-none" />
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        ))}
      </div>

      {/* ── Modal ── */}
      <Modal
        open={!!selectedSession}
        onClose={() => { setSelectedSession(null); setMessages([]); }}
        title={selectedSession
          ? `${getModuleLabel(selectedSession.module)} — ${formatDate(selectedSession.created_at)}`
          : ''}
        size="lg"
      >
        {loadingMessages ? (
          <div className="flex flex-col items-center justify-center h-32 gap-3 text-gray-400">
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              <Loader className="w-6 h-6 text-blue-500" />
            </motion.div>
            <p className="text-xs">Chargement des messages…</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10">
            <MessageSquare className="w-10 h-10 text-gray-200 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Aucun message dans cette session</p>
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="space-y-3 max-h-[420px] overflow-y-auto pr-1"
          >
            {messages.map((msg, i) => (
              <motion.div key={i} variants={cardVariant}>
                <ChatMessage {...msg} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </Modal>

      {/* ── Confirm Delete Modal ── */}
      <Modal
        open={!!sessionToDelete}
        onClose={() => setSessionToDelete(null)}
        title="Supprimer la consultation"
        size="md"
      >
        <div className="px-2 pb-2">
          <p className="text-gray-600 text-sm mb-6 leading-relaxed">
            Voulez-vous vraiment supprimer cet élément de votre historique ? <br />
            Cette action est <b>irréversible</b>.
          </p>
          <div className="flex items-center gap-3 justify-end">
            <button
              onClick={() => setSessionToDelete(null)}
              className="px-5 py-2 bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors"
            >
              Annuler
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={confirmDelete}
              className="flex items-center gap-2 px-5 py-2 bg-red-500 text-white text-sm font-semibold rounded-xl hover:bg-red-600 shadow-md shadow-red-200 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              Supprimer
            </motion.button>
          </div>
        </div>
      </Modal>
    </MainLayout>
  );
};

export default HistoryPage;
