import { useState, useRef, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react';
import Alert from '../ui/Alert';
import { register } from '../../services/authService';
import { getErrorMessage } from '../../utils/helpers';

const SkyInput = ({ label, name, type = 'text', value, onChange, placeholder, autoFocus, icon: Icon, right, hasError }) => (
  <div>
    <label className="block text-xs font-semibold text-sky-900 mb-1">{label}</label>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-sky-500 pointer-events-none" />
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`w-full pl-9 pr-10 py-2 bg-white/70 border rounded-lg text-xs text-sky-900 placeholder-sky-400/60 focus:outline-none focus:ring-2 focus:border-transparent transition-all ${
          hasError ? 'border-red-300 focus:ring-red-400' : 'border-sky-200 focus:ring-sky-400'
        }`}
      />
      {right}
    </div>
  </div>
);

/* ── Avoidance Button ── */
const AvoidButton = ({ isValid, loading, formRef, children }) => {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [shaking, setShaking] = useState(false);
  const shakeTimer = useRef(null);

  useEffect(() => {
    const form = formRef?.current;
    if (!form) return;

    const onMove = (e) => {
      if (isValid || loading) { setOffset({ x: 0, y: 0 }); return; }
      const btn = btnRef.current;
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const btnCX = rect.left + rect.width / 2;
      const btnCY = rect.top + rect.height / 2;
      const dx = e.clientX - btnCX;
      const dy = e.clientY - btnCY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const threshold = 320;

      if (dist < threshold) {
        const force = Math.pow((threshold - dist) / threshold, 1.6);
        const maxShift = 90;
        const safeDist = dist < 1 ? 1 : dist;
        setOffset({
          x: -(dx / safeDist) * force * maxShift,
          y: -(dy / safeDist) * force * maxShift,
        });
      } else {
        setOffset({ x: 0, y: 0 });
      }
    };

    const onLeave = () => { if (!isValid) setOffset({ x: 0, y: 0 }); };

    form.addEventListener('mousemove', onMove);
    form.addEventListener('mouseleave', onLeave);
    return () => {
      form.removeEventListener('mousemove', onMove);
      form.removeEventListener('mouseleave', onLeave);
    };
  }, [isValid, loading, formRef]);

  useEffect(() => { if (isValid) setOffset({ x: 0, y: 0 }); }, [isValid]);

  const handleClick = useCallback((e) => {
    if (!isValid && !loading) {
      e.preventDefault();
      setShaking(true);
      clearTimeout(shakeTimer.current);
      shakeTimer.current = setTimeout(() => setShaking(false), 500);
      setOffset({
        x: (Math.random() - 0.5) * 160,
        y: (Math.random() - 0.5) * 80,
      });
      setTimeout(() => setOffset({ x: 0, y: 0 }), 700);
    }
  }, [isValid, loading]);

  return (
    <div className="relative flex flex-col items-center" style={{ minHeight: '40px' }}>
      <button
        ref={btnRef}
        type={isValid ? 'submit' : 'button'}
        disabled={loading}
        onClick={handleClick}
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px)`,
          transition: isValid
            ? 'transform 0.35s ease, background-color 0.25s, box-shadow 0.25s'
            : 'transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1)',
          cursor: isValid ? (loading ? 'not-allowed' : 'pointer') : 'default',
          pointerEvents: loading ? 'none' : 'auto',
        }}
        className={`
          flex items-center justify-center gap-2 px-6 py-2 text-sm
          font-semibold rounded-xl shadow-md disabled:opacity-50
          ${isValid
            ? 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-400/30 active:scale-95 transition-colors'
            : shaking
              ? 'bg-red-400 text-white shadow-red-300/40'
              : 'bg-sky-300/60 text-sky-700/70 shadow-sky-200/20'
          }
        `}
      >
        {children}
      </button>
      {!isValid && !loading && (
        <p className="text-xs text-sky-400/80 mt-1 animate-fade-in select-none">
          Remplissez tous les champs ✦
        </p>
      )}
    </div>
  );
};

const SignupForm = () => {
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [form, setForm] = useState({ user_id: '', email: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isValid =
    form.user_id.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.password.length >= 6 &&
    form.confirm.length > 0 &&
    form.password === form.confirm &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true); setError('');
    try {
      await register({ user_id: form.user_id, email: form.email, password: form.password });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = () => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6)  return { label: 'Faible', color: 'bg-red-400',    w: 'w-1/3' };
    if (p.length < 10) return { label: 'Moyen',  color: 'bg-amber-400',  w: 'w-2/3' };
    return               { label: 'Fort',   color: 'bg-emerald-500', w: 'w-full' };
  };
  const strength = pwStrength();
  const confirmMismatch = form.confirm && form.confirm !== form.password;

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-6 gap-3 animate-scale-in">
        <div className="w-14 h-14 bg-emerald-100 border border-emerald-200 rounded-full flex items-center justify-center">
          <CheckCircle className="w-7 h-7 text-emerald-600" />
        </div>
        <h3 className="text-lg font-bold text-sky-900">Compte créé !</h3>
        <p className="text-xs text-sky-700/70">Redirection vers la connexion...</p>
        <div className="w-40 h-1 bg-sky-200 rounded-full overflow-hidden mt-1">
          <div className="h-full bg-sky-600 rounded-full" style={{ width: '100%', transition: 'width 2s linear' }} />
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <SkyInput label="Identifiant" name="user_id" value={form.user_id} onChange={handleChange}
        placeholder="Choisissez un identifiant" autoFocus icon={User} />

      <SkyInput label="Email" name="email" type="email" value={form.email} onChange={handleChange}
        placeholder="votre@email.com" icon={Mail} />

      {/* Password */}
      <div>
        <label className="block text-xs font-semibold text-sky-900 mb-1">Mot de passe</label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-sky-500 pointer-events-none" />
          <input name="password" type={showPass ? 'text' : 'password'} value={form.password}
            onChange={handleChange} placeholder="Min. 6 caractères"
            className="w-full pl-9 pr-10 py-2 bg-white/70 border border-sky-200 rounded-lg text-xs text-sky-900 placeholder-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all"
          />
          <button type="button" onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sky-400 hover:text-sky-600 transition-colors">
            {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
        {strength && (
          <div className="mt-1.5">
            <div className="h-1 bg-sky-200 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.w}`} />
            </div>
            <p className={`text-xs mt-0.5 font-medium ${
              strength.label === 'Fort' ? 'text-emerald-600' : strength.label === 'Moyen' ? 'text-amber-500' : 'text-red-500'
            }`}>{strength.label}</p>
          </div>
        )}
      </div>

      <SkyInput label="Confirmer le mot de passe" name="confirm" type="password"
        value={form.confirm} onChange={handleChange} placeholder="Répétez le mot de passe"
        icon={Lock} hasError={confirmMismatch}
        right={
          form.confirm && !confirmMismatch
            ? <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-emerald-500" />
            : null
        }
      />

      <div className="flex justify-center pt-1">
        <AvoidButton isValid={isValid} loading={loading} formRef={formRef}>
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>Créer mon compte <ArrowRight className="w-3.5 h-3.5" /></>
          )}
        </AvoidButton>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-sky-300/40" />
        <span className="text-xs text-sky-600/60">ou</span>
        <div className="flex-1 h-px bg-sky-300/40" />
      </div>

      <p className="text-center text-xs text-sky-800">
        Déjà inscrit ?{' '}
        <Link to="/login" className="text-sky-600 font-bold hover:text-sky-800 transition-colors">
          Se connecter →
        </Link>
      </p>
    </form>
  );
};

export default SignupForm;
