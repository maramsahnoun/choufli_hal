import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check, CreditCard, Shield, Zap, Star, Crown,
  Lock, CalendarDays, CheckCircle, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { subscribe } from '../services/subscriptionService';
import { getErrorMessage, isSubscriptionValid, formatDateShort } from '../utils/helpers';
import { SUBSCRIPTION_PLANS } from '../utils/constants';
import Alert from '../components/ui/Alert';
import SubscriptionProgress from '../components/shared/SubscriptionProgress';

const COLOR_STYLES = {
  blue: {
    ring: 'ring-blue-500 border-blue-400',
    bg: 'bg-blue-50', icon: 'bg-blue-100 text-blue-600',
    check: 'text-blue-500', btn: 'bg-blue-600 hover:bg-blue-700',
    glow: 'shadow-blue-200',
  },
  purple: {
    ring: 'ring-violet-500 border-violet-400',
    bg: 'bg-violet-50', icon: 'bg-violet-100 text-violet-600',
    check: 'text-violet-500', btn: 'bg-violet-600 hover:bg-violet-700',
    glow: 'shadow-violet-200',
  },
  emerald: {
    ring: 'ring-emerald-500 border-emerald-400',
    bg: 'bg-emerald-50', icon: 'bg-emerald-100 text-emerald-600',
    check: 'text-emerald-500', btn: 'bg-emerald-600 hover:bg-emerald-700',
    glow: 'shadow-emerald-200',
  },
};

const FAKE_CARDS = ['4242 4242 4242 4242', '5555 5555 5555 4444'];

const autoExpiry = () => {
  const d = new Date();
  return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear() + 3).slice(-2)}`;
};

/* ── Days remaining helper ── */
const getDaysLeft = (expiry) => {
  if (!expiry) return null;
  return Math.ceil((new Date(expiry) - new Date()) / 86400000);
};

const SubscriptionPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [selectedIdx, setSelectedIdx] = useState(1);
  const [step, setStep]               = useState(1);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [cardNumber, setCardNumber]   = useState('');
  const [cardName, setCardName]       = useState('');
  const expiry = autoExpiry();

  const selected              = SUBSCRIPTION_PLANS[selectedIdx];
  const alreadySubscribed     = isSubscriptionValid(user);
  const daysLeft              = getDaysLeft(user?.subscription_expiry);
  const loyaltyCount          = user?.subscription_count ?? 0;
  const formatCard = (val)    => val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const handlePayment = async () => {
    if (!cardNumber || !cardName) { setError('Veuillez remplir le numéro et le nom du titulaire.'); return; }
    setLoading(true); setError('');
    try {
      await subscribe({ user_id: user.user_id, plan: selected.id });
      localStorage.setItem('sub_activated_at', Date.now().toString());
      await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center p-4">
      <div className="fixed top-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-6xl animate-slide-up">

        {/* ── Close button ── */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white/70 hover:text-white rounded-xl border border-white/10 transition-all text-sm font-medium"
          >
            <X className="w-4 h-4" />
            Fermer
          </button>
        </div>

        {/* ── Header ── */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white/10 text-white/80 px-4 py-1.5 rounded-full text-sm font-medium mb-5 border border-white/10">
            <Shield className="w-4 h-4" />
            Paiement 100% sécurisé (simulation)
          </div>
          <h1 className="text-5xl font-bold text-white">Choisissez votre plan</h1>
          <p className="text-white/50 mt-3 text-xl">Accédez à tous les modules IA de santé</p>
        </div>

        {/* ── Loyalty progress (always visible) ── */}
        <div className="mb-6">
          <SubscriptionProgress count={loyaltyCount} onClaimed={async () => { await refreshUser(); navigate('/dashboard'); }} />
        </div>

        {/* ── Already subscribed banner ── */}
        {alreadySubscribed && (
          <div className="mb-6 flex items-start gap-5 p-6 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl animate-fade-in">
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center shrink-0">
              <CheckCircle className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-emerald-300 text-base">Vous avez déjà un abonnement actif</p>
              <p className="text-emerald-400/70 text-sm mt-0.5">
                Expire le{' '}
                <span className="font-bold text-emerald-300">{formatDateShort(user.subscription_expiry)}</span>
                {daysLeft !== null && (
                  <span className="ml-2 bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full text-[11px] font-bold">
                    {daysLeft > 0 ? `J-${daysLeft}` : 'Expiré'}
                  </span>
                )}
              </p>
              <p className="text-white/40 text-sm mt-1.5">
                Vous pourrez souscrire un nouveau plan après expiration.
              </p>
            </div>
            <div className="flex items-center gap-2 text-emerald-400/60 text-sm border border-emerald-500/30 px-4 py-2 rounded-xl">
              <CalendarDays className="w-3.5 h-3.5" />
              {user?.subscription_type === 'monthly' ? 'Premium · 30 j' : 'Séance · 7 j'}
            </div>
          </div>
        )}

        {error && <div className="mb-6"><Alert type="error" message={error} onClose={() => setError('')} /></div>}

        {step === 1 ? (
          <>
            {/* ── Plans grid ── */}
            <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 ${alreadySubscribed ? 'opacity-50 pointer-events-none select-none' : ''}`}>
              {SUBSCRIPTION_PLANS.map((plan, idx) => {
                const isSelected = selectedIdx === idx;
                const c = COLOR_STYLES[plan.color];
                const IconComp = [Zap, Star, Crown][idx];

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedIdx(idx)}
                    className={`
                      relative text-left rounded-2xl border-2 transition-all duration-200 overflow-hidden
                      ${isSelected
                        ? `ring-2 ${c.ring} bg-white shadow-2xl ${c.glow} -translate-y-1`
                        : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
                      }
                    `}
                  >
                    {plan.popular && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-500" />
                    )}
                    {plan.popular && (
                      <div className="absolute -top-px left-1/2 -translate-x-1/2">
                        <span className="block bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-bold px-4 py-1 rounded-b-full shadow">
                          ✦ Populaire
                        </span>
                      </div>
                    )}
                    <div className="p-8 pt-10">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${isSelected ? c.icon : 'bg-white/10'}`}>
                        <IconComp className={`w-7 h-7 ${isSelected ? '' : 'text-white/60'}`} />
                      </div>
                      <h3 className={`text-2xl font-bold mb-1.5 ${isSelected ? 'text-gray-900' : 'text-white'}`}>{plan.label}</h3>
                      <p className={`text-sm mb-5 ${isSelected ? 'text-gray-500' : 'text-white/40'}`}>{plan.description}</p>
                      <div className="mb-1">
                        <span className={`text-5xl font-bold ${isSelected ? 'text-gray-900' : 'text-white'}`}>{plan.price}</span>
                        <span className={`text-base ml-1.5 ${isSelected ? 'text-gray-500' : 'text-white/50'}`}>{plan.currency} {plan.duration}</span>
                      </div>
                      <p className={`text-sm mb-6 ${isSelected ? c.check : 'text-white/30'}`}>{plan.durationNote}</p>
                      <ul className="space-y-3">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-start gap-3">
                            <Check className={`w-5 h-5 mt-0.5 shrink-0 ${isSelected ? c.check : 'text-white/30'}`} />
                            <span className={`text-base ${isSelected ? 'text-gray-600' : 'text-white/50'}`}>{f}</span>
                          </li>
                        ))}
                      </ul>
                      {isSelected && (
                        <div className={`mt-6 w-full py-3 rounded-xl text-center text-base font-semibold text-white ${c.btn}`}>
                          Plan sélectionné ✓
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ── CTA button ── */}
            {alreadySubscribed ? (
              <div className="w-full flex items-center justify-center gap-3 py-5 bg-white/10 text-white/40 font-bold text-lg rounded-2xl border border-white/10 cursor-not-allowed select-none">
                <Lock className="w-6 h-6" />
                Abonnement actif — disponible dans {daysLeft} jour{daysLeft !== 1 ? 's' : ''}
              </div>
            ) : (
              <button
                onClick={() => setStep(2)}
                className="w-full flex items-center justify-center gap-3 py-5 bg-white text-gray-900 font-bold text-xl rounded-2xl hover:bg-gray-50 transition-all active:scale-95 shadow-xl"
              >
                <CreditCard className="w-5 h-5" />
                Continuer vers le paiement — {selected.price} {selected.currency}
              </button>
            )}

            <p className="text-center text-white/30 text-xs mt-4">
              Aucun paiement réel · Simulation uniquement
            </p>
          </>
        ) : (
          /* ── Payment form ── */
          <div className="max-w-md mx-auto bg-white rounded-2xl shadow-2xl p-7 animate-scale-in">
            <div className="flex items-center gap-3 mb-6 pb-5 border-b border-gray-100">
              <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-gray-900">Paiement simulé</h2>
                <p className="text-sm text-gray-500">Plan {selected.label}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-2xl text-gray-900">{selected.price}</p>
                <p className="text-xs text-gray-400">{selected.currency}</p>
              </div>
            </div>

            {error && <div className="mb-4"><Alert type="error" message={error} onClose={() => setError('')} /></div>}

            {/* Test cards */}
            <div className="mb-5 p-3 bg-amber-50 border border-amber-100 rounded-xl">
              <p className="text-xs text-amber-700 font-semibold mb-2">Cartes de test — cliquez pour remplir :</p>
              <div className="flex flex-wrap gap-2">
                {FAKE_CARDS.map((c) => (
                  <button key={c} onClick={() => setCardNumber(c)}
                    className="text-xs font-mono px-2.5 py-1 bg-white border border-amber-200 rounded-lg text-amber-800 hover:bg-amber-100 transition-colors">
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Numéro de carte</label>
                <input value={cardNumber} onChange={(e) => setCardNumber(formatCard(e.target.value))}
                  placeholder="0000 0000 0000 0000" maxLength={19}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom du titulaire</label>
                <input value={cardName} onChange={(e) => setCardName(e.target.value.toUpperCase())}
                  placeholder="NOM PRÉNOM"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase tracking-wide" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date d'expiration
                  <span className="ml-2 text-xs font-normal text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Auto</span>
                </label>
                <input value={expiry} readOnly
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-400 cursor-not-allowed font-mono" />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setStep(1)}
                className="px-5 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium">
                Retour
              </button>
              <button onClick={handlePayment} disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-200">
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Traitement...</>
                  : <><Shield className="w-4 h-4" /> Confirmer le paiement</>
                }
              </button>
            </div>

            <p className="text-center text-xs text-gray-400 mt-4">
              Simulation uniquement — aucun paiement réel effectué
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionPage;
