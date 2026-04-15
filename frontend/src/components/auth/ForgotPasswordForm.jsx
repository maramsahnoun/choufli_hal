import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, ShieldCheck } from 'lucide-react';
import Alert from '../ui/Alert';
import { forgotPassword, verifyOtp } from '../../services/authService';
import { getErrorMessage } from '../../utils/helpers';

// ── Step 1: Email ─────────────────────────────────────────────────────────────
const StepEmail = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true);
    setError('');
    try {
      await forgotPassword({ email });
      onSuccess(email.trim().toLowerCase());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-sky-900">Email</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            autoComplete="email"
            className="w-full rounded-xl border border-sky-200 bg-white/70 py-3 pl-10 pr-4 text-sm text-sky-900 placeholder-sky-400/60 transition-all focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={!isValid || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-sky-400/30 transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          : <> Envoyer le code <ArrowRight className="h-3.5 w-3.5" /> </>
        }
      </button>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-sky-300/40" />
        <span className="text-xs text-sky-600/60">ou</span>
        <div className="h-px flex-1 bg-sky-300/40" />
      </div>

      <p className="text-center text-sm text-sky-800">
        Retour a la connexion ?{' '}
        <Link to="/login" className="font-bold text-sky-600 transition-colors hover:text-sky-800">
          Se connecter →
        </Link>
      </p>
    </form>
  );
};

// ── Step 2: OTP ───────────────────────────────────────────────────────────────
const StepOtp = ({ email, onSuccess, onBack }) => {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const refs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  const otp = digits.join('');
  const isComplete = otp.length === 6 && /^\d{6}$/.test(otp);

  const handleChange = (index, value) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = char;
    setDigits(next);
    if (char && index < 5) refs[index + 1].current?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(''));
      refs[5].current?.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isComplete) return;
    setLoading(true);
    setError('');
    try {
      const data = await verifyOtp({ email, otp });
      onSuccess(data.reset_token);
    } catch (err) {
      setError(getErrorMessage(err));
      setDigits(['', '', '', '', '', '']);
      refs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className="rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-center">
        <ShieldCheck className="mx-auto mb-1 h-5 w-5 text-sky-500" />
        <p className="text-xs text-sky-700">
          Code envoye a <span className="font-semibold">{email}</span>
        </p>
        <p className="text-xs text-sky-500">Valable 10 minutes</p>
      </div>

      <div>
        <label className="mb-3 block text-sm font-semibold text-sky-900 text-center">
          Entrez le code a 6 chiffres
        </label>
        <div className="flex justify-center gap-2" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={refs[i]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="h-12 w-10 rounded-xl border-2 border-sky-200 bg-white text-center text-xl font-bold text-sky-900 transition-all focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={!isComplete || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-sky-400/30 transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading
          ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          : <> Verifier le code <ArrowRight className="h-3.5 w-3.5" /> </>
        }
      </button>

      <p className="text-center text-sm text-sky-800">
        Pas recu ?{' '}
        <button type="button" onClick={onBack} className="font-bold text-sky-600 transition-colors hover:text-sky-800">
          Renvoyer →
        </button>
      </p>
    </form>
  );
};

// ── Main component ────────────────────────────────────────────────────────────
const ForgotPasswordForm = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = email, 2 = otp
  const [email, setEmail] = useState('');

  return step === 1
    ? <StepEmail onSuccess={(e) => { setEmail(e); setStep(2); }} />
    : <StepOtp
        email={email}
        onSuccess={(token) => navigate('/reset-password', { state: { token } })}
        onBack={() => setStep(1)}
      />;
};

export default ForgotPasswordForm;
