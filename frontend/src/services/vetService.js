import api from './api';

// POST /vet/select-animal
// animal: "cat" | "dog"
export const selectAnimal = async ({ session_id, animal }) => {
  const response = await api.post('/vet/select-animal', { session_id, animal });
  return response.data; // { animal_selected, status }
};

// POST /vet/upload-image  — multipart form with session_id + animal + file (image)
export const uploadVetImage = async ({ session_id, animal, file }) => {
  const formData = new FormData();
  formData.append('session_id', session_id);
  formData.append('animal', animal);
  formData.append('file', file);

  // Delete the default 'application/json' Content-Type so axios can set
  // the correct multipart/form-data boundary automatically.
  const response = await api.post('/vet/upload-image', formData, {
    timeout: 120000,
    headers: { 'Content-Type': undefined },
  });
  return response.data; // { prediction, confidence, recommendation }
};

// POST /vet/chat  — long timeout because RAG subprocess loads ML models
export const chatVet = async ({ session_id, message, animal = 'dog', history = [] }) => {
  const response = await api.post('/vet/chat', { session_id, message, animal, history }, {
    timeout: 120000,
  });
  return response.data; // { reply }
};
