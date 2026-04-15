import { Heart, Brain, Stethoscope, PawPrint, Activity } from 'lucide-react';
import medicalImg from '../image/990b09bb-4b6d-4a8e-b972-9e7a65dfe04a.png';

const FloatingCard = ({ icon: Icon, label, desc, style }) => (
  <div className="absolute bg-white/90 backdrop-blur-md rounded-2xl px-5 py-4 flex items-center gap-4 shadow-xl border border-white animate-float" style={style}>
    <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
      <Icon className="w-6 h-6 text-blue-600" />
    </div>
    <div>
      <p className="text-gray-800 text-sm font-semibold leading-tight">{label}</p>
      <p className="text-gray-400 text-xs mt-0.5">{desc}</p>
    </div>
  </div>
);

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen relative flex items-center justify-center">

      {/* ── FULL PAGE BACKGROUND IMAGE ── */}
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${medicalImg})`,
          animation: 'slowZoom 20s ease-in-out infinite alternate',
        }}
      />
      {/* Light overlay — juste assez pour lisibilité */}
      <div className="fixed inset-0 bg-white/50 backdrop-blur-[8px]" />

      {/* ── CONTENT ── */}
      <div className="relative z-10 w-full min-h-screen flex">

        {/* LEFT — branding (desktop) */}
        <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 relative">

          {/* Floating cards */}
          <FloatingCard icon={Brain}       label="Psychologue IA"   desc="Analyse émotionnelle"  style={{ top: '14%',    left: '6%',   animationDelay: '0s',   animationDuration: '3.5s' }} />
          <FloatingCard icon={Stethoscope} label="Médecin IA"       desc="Consultation en ligne" style={{ top: '22%',    right: '5%',  animationDelay: '0.8s', animationDuration: '4s'   }} />
          <FloatingCard icon={PawPrint}    label="Vétérinaire IA"   desc="Chat 🐱 · Chien 🐶"   style={{ bottom: '22%', left: '5%',   animationDelay: '1.4s', animationDuration: '3.8s' }} />
          <FloatingCard icon={Activity}    label="Suivi de santé"   desc="Score & historique"    style={{ bottom: '14%', right: '4%',  animationDelay: '0.4s', animationDuration: '4.2s' }} />

          {/* Center content */}
          <div className="relative z-10 text-center max-w-md">
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="w-16 h-16 bg-blue-600/90 border border-blue-400/40 rounded-2xl flex items-center justify-center shadow-xl backdrop-blur-sm">
                <Heart className="w-8 h-8 text-white fill-white" />
              </div>
              <div className="text-left">
                <span className="text-4xl font-bold text-gray-900 drop-shadow-sm">
                  Choufli<span className="text-blue-600">Hal</span>
                </span>
                <p className="text-gray-500 text-sm mt-0.5">Médecine Intelligente</p>
              </div>
            </div>

            <div className="bg-white/70 backdrop-blur-md rounded-3xl p-10 shadow-2xl border border-white/80">
              <h2 className="text-4xl font-bold text-gray-900 leading-snug mb-4">
                La santé de demain,<br />
                <span className="text-blue-600">disponible aujourd'hui</span>
              </h2>
              <p className="text-gray-500 text-base leading-relaxed">
                Consultez des médecins IA pour la psychologie, la médecine générale et la santé animale — 24h/24, 7j/7.
              </p>

              <div className="flex items-center justify-center gap-10 mt-8 pt-6 border-t border-gray-100">
                {[
                  { value: '3',    label: 'Modules IA'  },
                  { value: '24/7', label: 'Disponible'  },
                  { value: '100%', label: 'Sécurisé'    },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{s.value}</p>
                    <p className="text-gray-400 text-sm mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
          <div className="w-full max-w-lg animate-slide-up">

            {/* Card form — sky glass */}
            <div className="bg-sky-200/50 backdrop-blur-2xl rounded-3xl shadow-2xl border border-sky-100/60 p-8">

              {/* Logo */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white/30 border border-white/50 rounded-xl flex items-center justify-center shadow-lg">
                  <Heart className="w-5 h-5 text-white fill-white" />
                </div>
                <span className="text-lg font-bold text-sky-900">
                  Choufli<span className="text-sky-600">Hal</span>
                </span>
              </div>

              {/* Title */}
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-sky-900">{title}</h1>
                {subtitle && <p className="text-sky-700/70 mt-1 text-sm">{subtitle}</p>}
              </div>

              {children}
            </div>

            <p className="text-center text-xs text-white/30 mt-5">
              © 2026 ChoufliHal — Tous droits réservés
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
