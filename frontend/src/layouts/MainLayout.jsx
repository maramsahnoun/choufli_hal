import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';
import Sidebar from '../components/shared/Sidebar';

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  enter:   { opacity: 1, y: 0,  transition: { duration: 0.28, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.18, ease: 'easeIn'  } },
};

const MainLayout = ({ children, noBg, noScroll }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen,  setMobileOpen]  = useState(false);
  const location = useLocation();

  return (
    <div className={`h-screen flex flex-col overflow-hidden ${noBg ? 'bg-transparent' : 'bg-gradient-to-br from-slate-400 via-gray-300 to-zinc-400'}`}>

      {/* ── Full-width navbar ── */}
      <Navbar
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onMobileMenu={() => setMobileOpen(true)}
        sidebarOpen={sidebarOpen}
      />

      {/* ── Sidebar + content (below navbar) ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          open={sidebarOpen}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />

        <main className={`flex-1 p-4 md:p-6 ${noScroll ? 'overflow-hidden' : 'overflow-y-auto'}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="enter"
              exit="exit"
              className={noScroll ? 'h-full' : undefined}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
