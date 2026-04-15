import api from './api';

/**
 * Send a message to the Psychologue AI assistant.
 * @param {string} sessionId - The current active session ID
 * @param {string} message - The user's message
 * @param {Array<{role: string, content: string}>} history - Last N conversation turns
 * @returns {Promise<string>} - The assistant's reply
 */
export const sendPsychologueMessage = async (sessionId, message, history = []) => {
  const { data } = await api.post('/api/psychologue-chat', { session_id: sessionId, message, history });
  return data.response;
};
