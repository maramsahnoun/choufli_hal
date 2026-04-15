import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCheck, AlertTriangle, XCircle, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/* ── helpers ── */
const getDaysLeft = (expiry) => {
  if (!expiry) return null;
  return Math.ceil((new Date(expiry) - new Date()) / (1000 * 60 * 60 * 24));
};

const buildNotifications = (user) => {
  if (!user) return [];
  const notifs   = [];
  const daysLeft = getDaysLeft(user.subscription_expiry);
  const isActive = user.subscription_status === 'active';
  const isExpired = !isActive || (user.subscription_expiry && new Date(user.subscription_expiry) < new Date());

  if (isExpired && user.subscription_status) {
    notifs.push({
      id: 'expired', type: 'error',
      title: 'Abonnement expiré',
      message: 'Votre accès aux modules IA est suspendu.',
      icon: XCircle, color: 'text-red-500',
      bg: 'bg-red-50', border: 'border-red-100', dot: 'bg-red-500',
    });
  }

  if (isActive && !isExpired && daysLeft !== null && daysLeft <= 3) {
    notifs.push({
      id: 'expiring', type: 'warning',
      title: 'Abonnement bientôt expiré',
      message: daysLeft <= 0 ? "Expire aujourd'hui !" : `Il reste ${daysLeft} jour${daysLeft > 1 ? 's' : ''}.`,
      icon: AlertTriangle, color: 'text-amber-500',
      bg: 'bg-amber-50', border: 'border-amber-100', dot: 'bg-amber-400',
    });
  }

  const activatedAt = localStorage.getItem('sub_activated_at');
  if (activatedAt && Date.now() - Number(activatedAt) < 24 * 60 * 60 * 1000) {
    notifs.push({
      id: 'activated', type: 'success',
      title: 'Abonnement activé',
      message: 'Bienvenue ! Tous les modules sont disponibles.',
      icon: CheckCircle, color: 'text-emerald-500',
      bg: 'bg-emerald-50', border: 'border-emerald-100', dot: 'bg-emerald-400',
    });
  }

  return notifs;
};

/* ── dropdown animation variants ── */
const dropdownVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.96, transformOrigin: 'top right' },
  show:   { opacity: 1, y: 0,  scale: 1,    transition: { type: 'spring', stiffness: 320, damping: 24 } },
  exit:   { opacity: 0, y: -6, scale: 0.96, transition: { duration: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, x: -8 },
  show:   (i) => ({ opacity: 1, x: 0, transition: { delay: i * 0.05, duration: 0.2 } }),
};

/* ── Component ── */
const NotificationBell = () => {
  const { user } = useAuth();
  const [open, setOpen]     = useState(false);
  const [readIds, setReadIds] = useState(
    () => JSON.parse(localStorage.getItem('notif_read') || '[]')
  );
  const dropdownRef = useRef(null);

  const notifications = buildNotifications(user);
  const unreadCount   = notifications.filter((n) => !readIds.includes(n.id)).length;

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = useCallback(() => {
    const ids = notifications.map((n) => n.id);
    setReadIds(ids);
    localStorage.setItem('notif_read', JSON.stringify(ids));
  }, [notifications]);

  const markOne = useCallback((id) => {
    setReadIds((prev) => {
      const next = [...new Set([...prev, id])];
      localStorage.setItem('notif_read', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* ── Bell button ── */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen((v) => !v)}
        className={`p-2 rounded-xl transition-all relative shadow-sm border ${
          open
            ? 'bg-blue-100 text-blue-600 border-blue-200'
            : 'bg-white/40 border-white/60 text-gray-700 hover:bg-white/60 hover:text-gray-900'
        }`}
        title="Notifications"
      >
        <motion.div
          animate={unreadCount > 0 ? { rotate: [0, -15, 15, -10, 10, 0] } : {}}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          <Bell className="w-5 h-5" />
        </motion.div>

        {/* Badge */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
            >
              {unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* ── Dropdown ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="dropdown"
            variants={dropdownVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-gray-400" />
                <span className="font-semibold text-gray-900 text-sm">Notifications</span>
                <AnimatePresence>
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                      className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Tout lire
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setOpen(false)}
                  className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto">
              {notifications.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-10 gap-2 text-gray-400"
                >
                  <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-1">
                    <Bell className="w-6 h-6 opacity-40" />
                  </div>
                  <p className="text-sm font-medium">Aucune notification</p>
                  <p className="text-xs text-gray-300">Tout est en ordre ✓</p>
                </motion.div>
              ) : (
                notifications.map((n, i) => {
                  const Icon = n.icon;
                  const isRead = readIds.includes(n.id);
                  return (
                    <motion.div
                      key={n.id}
                      custom={i}
                      variants={itemVariants}
                      initial="hidden"
                      animate="show"
                      whileHover={{ backgroundColor: isRead ? '#f9fafb' : undefined }}
                      onClick={() => markOne(n.id)}
                      className={`
                        flex items-start gap-3 px-4 py-3.5 cursor-pointer border-b border-gray-50 last:border-0
                        ${isRead ? 'opacity-55 bg-white' : n.bg}
                      `}
                    >
                      <span className={`mt-2 w-2 h-2 rounded-full shrink-0 ${isRead ? 'bg-transparent' : n.dot}`} />
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${n.bg} border ${n.border}`}>
                        <Icon className={`w-4 h-4 ${n.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${isRead ? 'text-gray-500' : 'text-gray-900'}`}>
                          {n.title}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer — expiry */}
            {user?.subscription_expiry && user?.subscription_status === 'active' && (
              <div className="px-4 py-2.5 bg-gray-50/80 border-t border-gray-100 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="text-xs text-gray-500">
                  Expire le{' '}
                  <span className="font-semibold text-gray-700">
                    {new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
                      .format(new Date(user.subscription_expiry))}
                  </span>
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
