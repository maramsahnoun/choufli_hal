import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

const types = {
  success: {
    wrapper: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    icon: CheckCircle,
    iconColor: 'text-emerald-500',
  },
  error: {
    wrapper: 'bg-red-50 border-red-200 text-red-800',
    icon: AlertCircle,
    iconColor: 'text-red-500',
  },
  warning: {
    wrapper: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
  },
  info: {
    wrapper: 'bg-blue-50 border-blue-200 text-blue-800',
    icon: Info,
    iconColor: 'text-blue-500',
  },
  urgent: {
    wrapper: 'bg-red-100 border-red-400 text-red-900',
    icon: AlertCircle,
    iconColor: 'text-red-600',
  },
};

const Alert = ({ type = 'info', title, message, onClose, className = '' }) => {
  const { wrapper, icon: Icon, iconColor } = types[type] || types.info;

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border ${wrapper} ${className} animate-fade-in`}>
      <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold text-sm">{title}</p>}
        {message && <p className="text-sm mt-0.5 leading-relaxed">{message}</p>}
      </div>
      {onClose && (
        <button onClick={onClose} className="shrink-0 opacity-60 hover:opacity-100 transition-opacity">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default Alert;
