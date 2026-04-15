import api from './api';

// GET /user/me
export const getMe = async () => {
  const response = await api.get('/user/me');
  return response.data; // { user_id, email, subscription_type, subscription_status, subscription_expiry }
};

// GET /user/sessions
export const getUserSessions = async () => {
  const response = await api.get('/user/sessions');
  return response.data; // [{ session_id, module, created_at }]
};
