import api from './api';

// POST /generaliste/chat
export const chatGeneraliste = async ({ session_id, message }) => {
  const response = await api.post('/generaliste/chat', { session_id, message });
  return response.data; // { reply, urgent }
};

// POST /generaliste/upload-pdf  — multipart form with session_id + file (PDF)
export const uploadPDF = async ({ session_id, file }) => {
  const formData = new FormData();
  formData.append('session_id', session_id);
  formData.append('file', file);

  const response = await api.post('/generaliste/upload-pdf', formData, {
    headers: { 'Content-Type': undefined },
  });
  return response.data; // { filename, analysis }
};
