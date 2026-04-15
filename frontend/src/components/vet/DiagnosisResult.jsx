import { motion } from 'framer-motion';
import { Activity, Lightbulb, Pill, CheckCircle, AlertTriangle } from 'lucide-react';

const DiagnosisResult = ({ result, animal }) => {
  const { prediction, confidence, recommendation } = result;
  const pct = confidence != null ? Math.round(confidence * 100) : null;

  const isHealthy  = prediction?.toLowerCase().includes('saine') || prediction?.toLowerCase().includes('healthy');
  const isError    = prediction?.toLowerCase().includes('erreur') || prediction?.toLowerCase().includes('indisponible');
  const isInvalid  = prediction?.toLowerCase().includes('non valide');

  const statusCfg = isError ? {
    bg: 'bg-gray-50', border: 'border-gray-200', iconBg: 'bg-gray-100',
    icon: Activity, iconColor: 'text-gray-500', textColor: 'text-gray-700',
    barColor: 'bg-gray-400',
  } : isInvalid ? {
    bg: 'bg-orange-50', border: 'border-orange-200', iconBg: 'bg-orange-100',
    icon: AlertTriangle, iconColor: 'text-orange-500', textColor: 'text-orange-800',
    barColor: 'bg-orange-400',
  } : isHealthy ? {
    bg: 'bg-emerald-50', border: 'border-emerald-200', iconBg: 'bg-emerald-100',
    icon: CheckCircle, iconColor: 'text-emerald-600', textColor: 'text-emerald-800',
    barColor: 'bg-emerald-500',
  } : {
    bg: 'bg-red-50', border: 'border-red-200', iconBg: 'bg-red-100',
    icon: AlertTriangle, iconColor: 'text-red-600', textColor: 'text-red-800',
    barColor: 'bg-red-500',
  };

  const StatusIcon = statusCfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm"
    >
      {/* Header */}
      <div className={`px-4 py-3 ${statusCfg.bg} border-b ${statusCfg.border} flex items-center gap-2`}>
        <StatusIcon className={`w-4 h-4 ${statusCfg.iconColor}`} />
        <span className={`text-sm font-semibold ${statusCfg.textColor}`}>
          Résultat du diagnostic IA — {animal === 'cat' ? 'Chat 🐱' : 'Chien 🐶'}
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Prediction badge */}
        {prediction && (
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${statusCfg.bg} border ${statusCfg.border}`}>
            <div className={`p-2 rounded-lg ${statusCfg.iconBg} shrink-0`}>
              <StatusIcon className={`w-4 h-4 ${statusCfg.iconColor}`} />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-0.5">Diagnostic</p>
              <p className={`text-sm font-bold ${statusCfg.textColor}`}>{prediction}</p>
            </div>
          </div>
        )}

        {/* Confidence bar */}
        {pct != null && (
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1.5">
              <span>Confiance du modèle</span>
              <span className="font-bold text-gray-700">{pct}%</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={`h-full rounded-full ${statusCfg.barColor}`}
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-1">
              {pct >= 80 ? 'Confiance élevée' : pct >= 60 ? 'Confiance modérée' : 'Confiance faible — à confirmer'}
            </p>
          </div>
        )}

        {/* Recommendation */}
        {recommendation && (
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-50 rounded-lg shrink-0">
              <Lightbulb className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-0.5">Recommandation</p>
              <p className="text-sm text-gray-700 leading-relaxed">{recommendation}</p>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        {!isInvalid && (
          <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-100 rounded-lg">
            <Pill className="w-4 h-4 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-800">
              Résultat indicatif uniquement. Consultez un vétérinaire pour un diagnostic complet.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DiagnosisResult;
