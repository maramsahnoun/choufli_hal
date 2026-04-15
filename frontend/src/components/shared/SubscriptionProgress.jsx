import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Gift, Lock, Trophy, Sparkles } from 'lucide-react';
import { claimFree } from '../../services/subscriptionService';

/**
 * SubscriptionProgress  (Framer Motion edition)
 * Props:
 *   count  {number}  0–3  paid subscriptions completed
 */
const SubscriptionProgress = ({ count = 0, onClaimed }) => {
  const freeActive  = count >= 3;
  const pct         = Math.min(Math.round((count / 3) * 100), 100);
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState('');

  const handleClaim = async () => {
    setClaiming(true);
    setClaimError('');
    try {
      await claimFree();
      if (onClaimed) onClaimed();
    } catch (err) {
      setClaimError(err?.response?.data?.detail || 'Erreur lors de l\'activation');
    } finally {
      setClaiming(false);
    }
  };

  /* stagger boxes in on mount / count change */
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(false);
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, [count]);

  const boxes = [
    { idx: 0, paid: true  },
    { idx: 1, paid: true  },
    { idx: 2, paid: true  },
    { idx: 3, paid: false },
  ];

  return (
    <div className="relative bg-white rounded-2xl border border-gray-100 shadow-sm p-5 overflow-hidden">

      {/* subtle gradient bg */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/40 via-transparent to-violet-50/30 pointer-events-none" />

      {/* ── Header ── */}
      <div className="relative flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-gray-900">Programme fidélité</h3>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {freeActive
              ? '🎉 Félicitations ! Abonnement gratuit débloqué.'
              : `${3 - count} abonnement${3 - count > 1 ? 's' : ''} restant${3 - count > 1 ? 's' : ''} pour le FREE`}
          </p>
        </div>

        <AnimatePresence>
          {freeActive && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className="flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full"
            >
              <Gift className="w-3 h-3" /> ACTIF
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* ── Boxes ── */}
      <div className="relative flex items-center gap-1">
        {boxes.map((box, i) => {
          const isChecked = box.paid ? count > box.idx : freeActive;
          const isFree    = !box.paid;
          const isNext    = !isChecked && (box.paid ? count === box.idx : count === 3);

          return (
            <div key={box.idx} className="flex-1 flex flex-col items-center gap-1.5">
              <div className="flex items-center w-full">
                {/* connector before */}
                {i > 0 && (
                  <motion.div
                    className="h-0.5 flex-1 rounded-full"
                    animate={{ backgroundColor: isChecked ? '#34d399' : '#e5e7eb' }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                  />
                )}

                {/* box */}
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={mounted ? { scale: 1, opacity: 1 } : { scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20, delay: i * 0.1 }}
                  className={`
                    relative flex items-center justify-center rounded-xl transition-all duration-300
                    ${isFree
                      ? freeActive
                        ? 'w-14 h-14 shadow-lg shadow-emerald-200'
                        : isNext
                          ? 'w-14 h-14 border-2 border-dashed border-amber-300 bg-amber-50'
                          : 'w-14 h-14 border-2 border-dashed border-gray-200 bg-gray-50'
                      : isChecked
                        ? 'w-12 h-12 shadow-md shadow-blue-200'
                        : isNext
                          ? 'w-12 h-12 border-2 border-blue-300 bg-blue-50 ring-2 ring-blue-100'
                          : 'w-12 h-12 border-2 border-gray-200 bg-gray-50'
                    }
                  `}
                  style={
                    isChecked && !isFree
                      ? { background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }
                      : isFree && freeActive
                        ? { background: 'linear-gradient(135deg, #10b981, #14b8a6)' }
                        : {}
                  }
                >
                  <AnimatePresence mode="wait">
                    {isChecked && !isFree && (
                      <motion.div
                        key="check"
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                      >
                        <Check className="w-5 h-5 text-white stroke-[3]" />
                      </motion.div>
                    )}
                    {isFree && freeActive && (
                      <motion.div
                        key="gift"
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: [1, 1.15, 1], rotate: 0 }}
                        transition={{ duration: 0.5, times: [0, 0.5, 1] }}
                      >
                        <Gift className="w-6 h-6 text-white" />
                      </motion.div>
                    )}
                    {isFree && !freeActive && (
                      <motion.div key="lock" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <Lock className={`w-4 h-4 ${isNext ? 'text-amber-400' : 'text-gray-300'}`} />
                      </motion.div>
                    )}
                    {!isChecked && !isFree && (
                      <motion.span
                        key="num"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`text-xs font-bold ${isNext ? 'text-blue-500' : 'text-gray-300'}`}
                      >
                        {i + 1}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* pulse ring on next */}
                  {isNext && !isFree && (
                    <motion.span
                      className="absolute inset-0 rounded-xl border-2 border-blue-400"
                      animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0, 0.8] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                    />
                  )}
                </motion.div>

                {/* connector after */}
                {i < boxes.length - 1 && (
                  <motion.div
                    className="h-0.5 flex-1 rounded-full"
                    animate={{ backgroundColor: count > box.idx + 1 || (box.idx === 2 && freeActive) ? '#34d399' : '#e5e7eb' }}
                    transition={{ duration: 0.5, delay: i * 0.1 + 0.1 }}
                  />
                )}
              </div>

              {/* label */}
              <span className={`text-[10px] font-semibold text-center ${
                isFree
                  ? freeActive ? 'text-emerald-600' : isNext ? 'text-amber-500' : 'text-gray-400'
                  : isChecked ? 'text-blue-600' : isNext ? 'text-blue-400' : 'text-gray-400'
              }`}>
                {isFree ? 'FREE' : `#${i + 1}`}
              </span>
            </div>
          );
        })}
      </div>

      {/* ── Progress bar ── */}
      <div className="relative mt-5">
        <div className="flex justify-between text-xs text-gray-400 mb-1.5">
          <span>{count}/3 abonnements complétés</span>
          <motion.span
            key={pct}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-semibold text-blue-500"
          >
            {pct}%
          </motion.span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #3b82f6, #6366f1, #8b5cf6)' }}
            initial={{ width: '0%' }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
          />
        </div>

        {/* tooltip */}
        {!freeActive && (
          <p className="text-[10px] text-gray-400 mt-1.5 text-center">
            ✦ Complétez 3 abonnements pour débloquer votre jour GRATUIT
          </p>
        )}
      </div>

      {/* ── Claim button ── */}
      {freeActive && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative mt-4"
        >
          {claimError && (
            <p className="text-xs text-red-500 text-center mb-2">{claimError}</p>
          )}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleClaim}
            disabled={claiming}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-bold shadow-lg shadow-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {claiming ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {claiming ? 'Activation...' : 'Réclamer mon jour gratuit'}
          </motion.button>
        </motion.div>
      )}

      {/* glow when free is close (count === 2) */}
      {count === 2 && (
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          animate={{ boxShadow: ['0 0 0px #10b98100', '0 0 24px #10b98133', '0 0 0px #10b98100'] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
        />
      )}
    </div>
  );
};

export default SubscriptionProgress;
