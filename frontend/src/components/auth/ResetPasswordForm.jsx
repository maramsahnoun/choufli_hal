import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle, Eye, EyeOff, Lock } from 'lucide-react';
import Alert from '../ui/Alert';
import { resetPassword } from '../../services/authService';
import { getErrorMessage } from '../../utils/helpers';

const ResetPasswordForm = () => {
  const location = useLocation();
  const token = location.state?.token || '';

  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const tokenMissing = !token;
  const passwordsMatch = form.newPassword.length > 0 && form.newPassword === form.confirmPassword;
  const isValid = !tokenMissing && form.newPassword.length >= 6 && passwordsMatch;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const data = await resetPassword({ token, new_password: form.newPassword });
      setSuccess(data.message || 'Mot de passe mis a jour avec succes');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {tokenMissing && (
        <Alert
          type="error"
          message="Session invalide. Recommencez depuis la page mot de passe oublie."
          onClose={() => {}}
        />
      )}

      {success && (
        <div className="animate-scale-in rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100">
            <CheckCircle className="h-7 w-7 text-emerald-600" />
          </div>
          <h3 className="text-lg font-bold text-sky-900">Mot de passe mis a jour</h3>
          <p className="mt-2 text-sm text-sky-700/80">{success}</p>
          <Link
            to="/login"
            className="mt-4 inline-block rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700"
          >
            Se connecter →
          </Link>
        </div>
      )}

      {!success && (
        <>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-sky-900">Nouveau mot de passe</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
              <input
                name="newPassword"
                type={showPassword ? 'text' : 'password'}
                value={form.newPassword}
                onChange={handleChange}
                placeholder="Minimum 6 caracteres"
                autoComplete="new-password"
                disabled={tokenMissing}
                className="w-full rounded-xl border border-sky-200 bg-white/70 py-3 pl-10 pr-12 text-sm text-sky-900 placeholder-sky-400/60 transition-all focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sky-400 transition-colors hover:text-sky-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-sky-900">Confirmer le mot de passe</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
              <input
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Repetez le mot de passe"
                autoComplete="new-password"
                disabled={tokenMissing}
                className="w-full rounded-xl border border-sky-200 bg-white/70 py-3 pl-10 pr-4 text-sm text-sky-900 placeholder-sky-400/60 transition-all focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50"
              />
            </div>
            {form.confirmPassword && !passwordsMatch && (
              <p className="mt-1 text-xs text-red-500">Les mots de passe ne correspondent pas.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isValid || loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-sky-400/30 transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              : <> Mettre a jour <ArrowRight className="h-3.5 w-3.5" /> </>
            }
          </button>
        </>
      )}

      {!success && (
        <>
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
        </>
      )}
    </form>
  );
};

export default ResetPasswordForm;
