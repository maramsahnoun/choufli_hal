import api from './api';

// POST /psy/process-voice
export const processVoice = async ({ session_id, message }) => {
  const response = await api.post('/psy/process-voice', { session_id, message });
  return response.data; // { reply, emotion_detected, confidence }
};

// POST /psy/process-frame  — multipart form with session_id + file (frame image)
export const processFrame = async ({ session_id, frameBlob }) => {
  const formData = new FormData();
  formData.append('session_id', session_id);
  formData.append('file', frameBlob, 'frame.jpg');

  const response = await api.post('/psy/process-frame', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data; // { emotion, confidence }
};
