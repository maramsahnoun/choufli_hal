import api from './api';

// POST /subscription/subscribe
export const subscribe = async ({ user_id, plan }) => {
  const response = await api.post('/subscription/subscribe', { user_id, plan });
  return response.data;
};

// POST /subscription/claim-free
export const claimFree = async () => {
  const response = await api.post('/subscription/claim-free');
  return response.data;
};

// GET /subscription/history
export const getSubscriptionHistory = async () => {
  const response = await api.get('/subscription/history');
  return response.data;
};
