export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
};

export const formatDateShort = (dateString) => {
  if (!dateString) return 'N/A';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
};

export const getModuleLabel = (module) => {
  const map = {
    psy: 'Psychologue',
    generaliste: 'Médecin Généraliste',
    vet: 'Vétérinaire',
    vet_cat: 'Vétérinaire — Chat 🐱',
    vet_dog: 'Vétérinaire — Chien 🐶',
  };
  return map[module] || module;
};

export const getModuleColor = (module) => {
  const map = {
    psy: 'purple',
    generaliste: 'blue',
    vet: 'green',
  };
  return map[module] || 'gray';
};

export const isSubscriptionValid = (user) => {
  if (!user) return false;
  if (user.subscription_status !== 'active') return false;
  if (user.subscription_expiry && new Date(user.subscription_expiry) < new Date()) return false;
  return true;
};

export const getErrorMessage = (error) => {
  if (error?.response?.data?.detail) {
    return typeof error.response.data.detail === 'string'
      ? error.response.data.detail
      : JSON.stringify(error.response.data.detail);
  }
  if (error?.message === 'Network Error' || error?.code === 'ERR_NETWORK') {
    return 'Impossible de contacter le serveur. Vérifiez que le backend est lancé sur le port 8000.';
  }
  return error?.message || 'Une erreur est survenue';
};
