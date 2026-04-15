import api from './api';

/**
 * POST /session/start/{module}
 * Backend model: SessionRequest { user_id: str }
 * Also requires Bearer token (added by Axios interceptor)
 *
 * NOTE: The backend uses `module` only as a string label stored in DB.
 * We use 'psy' | 'generaliste' | 'vet_cat' | 'vet_dog' to keep
 * cat and dog sessions isolated.
 */
export const startSession = async (module, user_id) => {
  const response = await api.post(
    `/session/start/${module}`,
    { user_id },                            // matches SessionRequest(user_id: str)
  );
  return response.data;                     // { session_id, module, status }
};

/**
 * GET /session/history/{session_id}
 */
export const getSessionHistory = async (session_id) => {
  const response = await api.get(`/session/history/${session_id}`);
  return response.data;                     // [{ sender, message, created_at }]
};

/**
 * DELETE /session/{session_id}
 */
export const deleteSession = async (session_id) => {
  const response = await api.delete(`/session/${session_id}`);
  return response.data;
};
