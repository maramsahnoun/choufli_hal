import { useState, useRef, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import Alert from '../ui/Alert';
import { login } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/helpers';

const SkyInput = ({ label, name, type = 'text', value, onChange, placeholder, autoComplete, autoFocus, icon: Icon, right }) => (
  <div>
    <label className="mb-1.5 block text-sm font-semibold text-sky-900">{label}</label>
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        className="w-full rounded-xl border border-sky-200 bg-white/70 py-3 pl-10 pr-12 text-sm text-sky-900 placeholder-sky-400/60 transition-all focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
      />
      {right}
    </div>
  </div>
);

const AvoidButton = ({ isValid, loading, formRef, children }) => {
  const btnRef = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [shaking, setShaking] = useState(false);
  const shakeTimer = useRef(null);

  useEffect(() => {
    const form = formRef?.current;
    if (!form) return;

    const onMove = (e) => {
      if (isValid || loading) {
        setOffset({ x: 0, y: 0 });
        return;
      }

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
        const nx = -(dx / safeDist) * force * maxShift;
        const ny = -(dy / safeDist) * force * maxShift;
        setOffset({ x: nx, y: ny });
      } else {
        setOffset({ x: 0, y: 0 });
      }
    };

    const onLeave = () => {
      if (!isValid) setOffset({ x: 0, y: 0 });
    };

    form.addEventListener('mousemove', onMove);
    form.addEventListener('mouseleave', onLeave);

    return () => {
      form.removeEventListener('mousemove', onMove);
      form.removeEventListener('mouseleave', onLeave);
    };
  }, [isValid, loading, formRef]);

  useEffect(() => {
    if (isValid) setOffset({ x: 0, y: 0 });
  }, [isValid]);

  const handleClick = useCallback((e) => {
    if (!isValid && !loading) {
      e.preventDefault();
      setShaking(true);
      clearTimeout(shakeTimer.current);
      shakeTimer.current = setTimeout(() => setShaking(false), 500);
      const jx = (Math.random() - 0.5) * 160;
      const jy = (Math.random() - 0.5) * 80;
      setOffset({ x: jx, y: jy });
      setTimeout(() => setOffset({ x: 0, y: 0 }), 700);
    }
  }, [isValid, loading]);

  return (
    <div className="relative flex flex-col items-center" style={{ minHeight: '44px' }}>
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
        className={`flex items-center justify-center gap-2 rounded-xl px-6 py-2 text-sm font-semibold shadow-md disabled:cursor-not-allowed disabled:opacity-50 ${
          isValid
            ? 'bg-sky-600 text-white shadow-sky-400/30 transition-colors hover:bg-sky-700 active:scale-95'
            : shaking
              ? 'bg-red-400 text-white shadow-red-300/40'
              : 'bg-sky-300/60 text-sky-700/70 shadow-sky-200/20'
        }`}
      >
        {children}
      </button>

      {!isValid && !loading && (
        <p className="mt-1.5 animate-fade-in select-none text-xs text-sky-400/80">
          Remplissez tous les champs ✦
        </p>
      )}
    </div>
  );
};

const LoginForm = () => {
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [form, setForm] = useState({ user_id: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValid = form.user_id.trim().length > 0 && form.password.length > 0;

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setError('');
    try {
      const data = await login({ user_id: form.user_id, password: form.password });
      loginSuccess(data.access_token);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <SkyInput
        label="Identifiant"
        name="user_id"
        value={form.user_id}
        onChange={handleChange}
        placeholder="Votre identifiant"
        autoComplete="username"
        autoFocus
        icon={User}
      />

      <SkyInput
        label="Mot de passe"
        name="password"
        type={showPass ? 'text' : 'password'}
        value={form.password}
        onChange={handleChange}
        placeholder="••••••••"
        autoComplete="current-password"
        icon={Lock}
        right={(
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sky-400 transition-colors hover:text-sky-600"
          >
            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      />

      <div className="-mt-1 flex justify-end">
        <Link to="/forgot-password" className="text-xs font-semibold text-sky-600 transition-colors hover:text-sky-800">
          Mot de passe oublie ?
        </Link>
      </div>

      <div className="flex justify-center pt-1">
        <AvoidButton isValid={isValid} loading={loading} formRef={formRef}>
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <>Se connecter <ArrowRight className="h-3.5 w-3.5" /></>
          )}
        </AvoidButton>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-sky-300/40" />
        <span className="text-xs text-sky-600/60">ou</span>
        <div className="h-px flex-1 bg-sky-300/40" />
      </div>

      <p className="text-center text-sm text-sky-800">
        Pas encore de compte ?{' '}
        <Link to="/signup" className="font-bold text-sky-600 transition-colors hover:text-sky-800">
          Creer un compte →
        </Link>
      </p>
    </form>
  );
};

export default LoginForm;
