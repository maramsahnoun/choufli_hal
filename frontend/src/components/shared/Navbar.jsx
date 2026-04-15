import { motion } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen, Menu, LogOut, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = ({ onToggleSidebar, onMobileMenu, sidebarOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0,   opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="h-16 w-full bg-white/20 backdrop-blur-xl border-b border-white/30 flex items-center px-4 md:px-6 gap-3 shrink-0 shadow-sm z-30"
    >
      {/* Toggle desktop */}
      <motion.button
        whileHover={{ scale: 1.08, backgroundColor: 'rgba(255,255,255,0.25)' }}
        whileTap={{ scale: 0.93 }}
        onClick={onToggleSidebar}
        className="hidden lg:flex p-2 rounded-xl text-gray-700 hover:text-gray-900 transition-colors"
        title={sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
      >
        {sidebarOpen
          ? <PanelLeftClose className="w-5 h-5" />
          : <PanelLeftOpen  className="w-5 h-5" />
        }
      </motion.button>

      {/* Toggle mobile */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
        onClick={onMobileMenu}
        className="lg:hidden p-2 rounded-xl hover:bg-white/20 text-gray-600 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </motion.button>

      {/* Logo */}
      <Link to="/dashboard" className="flex items-center gap-2 mr-auto group">
        <motion.div
          whileHover={{ rotate: [0, -8, 8, 0], scale: 1.05 }}
          transition={{ duration: 0.4 }}
          className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm shadow-blue-200"
        >
          <Heart className="w-4 h-4 text-white fill-white" />
        </motion.div>
        <span className="font-bold text-gray-800 hidden sm:block">
          Choufli<span className="text-blue-600">Hal</span>
        </span>
      </Link>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {user && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/30 backdrop-blur-sm border border-white/40 rounded-full"
          >
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span className="text-sm font-semibold text-gray-800">{user.user_id}</span>
          </motion.div>
        )}

        <NotificationBell />

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
          onClick={handleLogout}
          className="p-2 rounded-xl bg-white/40 border border-white/60 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"
          title="Déconnexion"
        >
          <LogOut className="w-5 h-5" />
        </motion.button>
      </div>
    </motion.header>
  );
};

export default Navbar;
