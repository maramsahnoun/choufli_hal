import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Stethoscope, PawPrint, LayoutDashboard,
  History, CreditCard, X, LogOut, ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSubscriptionValid } from '../../utils/helpers';

const navItems = [
  { to: '/dashboard',    label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/psy',          label: 'Psychologue',      icon: Brain,       color: 'text-purple-600', bg: 'bg-purple-50',  dot: 'bg-purple-500' },
  { to: '/generaliste',  label: 'Généraliste',      icon: Stethoscope, color: 'text-blue-600',   bg: 'bg-blue-50',    dot: 'bg-blue-500'   },
  { to: '/vet',          label: 'Vétérinaire',      icon: PawPrint,    color: 'text-emerald-600',bg: 'bg-emerald-50', dot: 'bg-emerald-500'},
  { to: '/history',      label: 'Historique',       icon: History },
  { to: '/subscription', label: 'Abonnement',       icon: CreditCard },
];

const Sidebar = ({ open, mobileOpen, onMobileClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const subscribed = isSubscriptionValid(user);

  const daysLeft = (() => {
    if (!user?.subscription_expiry || !subscribed) return null;
    return Math.ceil((new Date(user.subscription_expiry) - new Date()) / 86400000);
  })();
  const expiringSoon = daysLeft !== null && daysLeft <= 3;

  const handleLogout = () => { logout(); navigate('/login'); };

  const innerContent = (onClose) => (
    <>
      {/* Mobile close button */}
      {onClose && (
        <div className="h-12 flex items-center justify-end px-4 border-b border-white/20 shrink-0">
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/30 text-gray-600"
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>
      )}

      {/* User card */}
      {user && (
        <div className="px-4 py-3 border-b border-white/20 shrink-0">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-3 p-2.5 bg-white/30 backdrop-blur-sm rounded-xl border border-white/40"
          >
            <div className="relative">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {user.user_id?.charAt(0)?.toUpperCase()}
              </div>
              <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white/80 ${subscribed ? 'bg-emerald-400' : 'bg-gray-300'}`} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.user_id}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </motion.div>

          <div className={`mt-2 flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium ${
            subscribed
              ? expiringSoon
                ? 'bg-amber-50/80 text-amber-700 border border-amber-200'
                : 'bg-emerald-50/80 text-emerald-700 border border-emerald-200'
              : 'bg-red-50/80 text-red-600 border border-red-200'
          }`}>
            {subscribed
              ? expiringSoon
                ? <><AlertTriangle className="w-3 h-3 shrink-0 mr-1" />Expire dans {daysLeft}j</>
                : <><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse mr-1 inline-block" />Abonnement actif</>
              : <><span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1 inline-block" />Non abonné</>
            }
            {daysLeft !== null && subscribed && (
              <span className="opacity-60 tabular-nums">J-{daysLeft}</span>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const { to, label, color, bg, dot } = item;
          const NavIcon = item.icon;
          const isSubLink = to === '/subscription';
          const showAlert = isSubLink && (expiringSoon || !subscribed);

          return (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `
                group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                transition-colors duration-150
                ${isActive
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-900/30'
                  : 'text-gray-700 hover:bg-white/30 hover:text-gray-900'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  <motion.span
                    whileHover={{ scale: isActive ? 1 : 1.1 }}
                    className={`p-1 rounded-lg ${isActive ? 'bg-white/20' : (bg || 'bg-white/30')}`}
                  >
                    <NavIcon className={`w-4 h-4 ${isActive ? 'text-white' : (color || 'text-gray-500')}`} />
                  </motion.span>
                  <span className="flex-1">{label}</span>

                  {dot && !isActive && (
                    <span className={`w-1.5 h-1.5 rounded-full ${dot} opacity-60`} />
                  )}

                  {showAlert && !isActive && (
                    <motion.span
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        expiringSoon ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {expiringSoon ? `J-${daysLeft}` : '!'}
                    </motion.span>
                  )}

                  {!isActive && !showAlert && !dot && (
                    <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-40 transition-opacity" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-4 shrink-0">
        <motion.button
          whileHover={{ x: 3 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50/60 transition-colors"
        >
          <span className="p-1 bg-red-50/80 rounded-lg">
            <LogOut className="w-4 h-4 text-red-500" />
          </span>
          Déconnexion
        </motion.button>
      </div>
    </>
  );

  return (
    <>
      {/* ── Mobile overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed top-16 inset-x-0 bottom-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
            onClick={onMobileClose}
          />
        )}
      </AnimatePresence>

      {/* ── Desktop sidebar — slide width ── */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.aside
            key="desktop-sidebar"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="hidden lg:flex flex-col shrink-0 overflow-hidden bg-white/20 backdrop-blur-xl border-r border-white/30 sticky top-0 h-full z-20"
          >
            {innerContent(null)}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Mobile sidebar — slide from left ── */}
      <aside
        className={`
          fixed top-16 left-0 bottom-0 z-50 w-64
          bg-white/30 backdrop-blur-2xl border-r border-white/30 shadow-2xl
          flex flex-col lg:hidden
          transition-transform duration-300
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {innerContent(onMobileClose)}
      </aside>
    </>
  );
};

export default Sidebar;
