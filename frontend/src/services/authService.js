import api from './api';

// POST /auth/register
export const register = async ({ user_id, email, password }) => {
  const response = await api.post('/auth/register', { user_id, email, password });
  return response.data;
};

// POST /auth/login  — backend uses OAuth2PasswordRequestForm (username, password)
export const login = async ({ user_id, password }) => {
  const formData = new URLSearchParams();
  formData.append('username', user_id);
  formData.append('password', password);

  const response = await api.post('/auth/login', formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return response.data; // { access_token, token_type }
};

export const forgotPassword = async ({ email }) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

export const verifyOtp = async ({ email, otp }) => {
  const response = await api.post('/auth/verify-otp', { email, otp });
  return response.data; // { reset_token }
};

export const resetPassword = async ({ token, new_password }) => {
  const response = await api.post('/auth/reset-password', { token, new_password });
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
};
