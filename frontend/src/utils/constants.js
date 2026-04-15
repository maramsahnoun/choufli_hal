export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Maps to backend plans: 'per_session' (7 days) or 'monthly' (30 days)
export const SUBSCRIPTION_PLANS = [
  {
    id: 'per_session',
    label: 'Séance',
    price: '6',
    currency: 'TND',
    duration: 'par séance',
    durationNote: 'Accès 7 jours',
    description: 'Idéal pour un besoin ponctuel',
    color: 'blue',
    popular: false,
    features: [
      'Accès pendant 7 jours',
      'Tous les modules IA',
      'Psychologue · Généraliste · Vétérinaire',
      'Historique de session',
      'Support standard',
    ],
  },
  {
    id: 'weekly',
    label: 'Hebdomadaire',
    price: '15',
    currency: 'TND',
    duration: '/ semaine',
    durationNote: 'Accès 7 jours',
    description: 'Le plus populaire — usage régulier',
    color: 'purple',
    popular: true,
    features: [
      'Accès illimité 7 jours',
      'Tous les modules IA',
      'Consultations illimitées',
      'Historique complet',
      'Upload PDF & images',
      'Support prioritaire',
    ],
  },
  {
    id: 'monthly',
    label: 'Premium',
    price: '35',
    currency: 'TND',
    duration: '/ mois',
    durationNote: 'Accès 30 jours',
    description: 'Suivi médical complet longue durée',
    color: 'emerald',
    popular: false,
    features: [
      'Accès illimité 30 jours',
      'Tous les modules IA',
      'Consultations illimitées',
      'Historique & export PDF',
      'Nouveautés en avant-première',
      'Support premium 24/7',
    ],
  },
];

export const MODULES = {
  psy:         { id: 'psy',         label: 'Psychologue',       color: 'purple', description: 'Consultation psychologique avec analyse émotionnelle par caméra' },
  generaliste: { id: 'generaliste', label: 'Médecin Généraliste', color: 'blue',  description: 'Consultation médicale générale et analyse de documents' },
  vet:         { id: 'vet',         label: 'Vétérinaire',        color: 'green',  description: 'Diagnostic vétérinaire pour chats et chiens' },
};

export const ANIMALS = {
  cat: { id: 'cat', label: 'Chat',  emoji: '🐱' },
  dog: { id: 'dog', label: 'Chien', emoji: '🐶' },
};
