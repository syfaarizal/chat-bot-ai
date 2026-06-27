/**
 * api.js
 * Seluruh komunikasi (Fetch API) antara frontend dan AI Assistant API.
 * Tidak ada logika UI di sini — file ini hanya bertugas mengirim request
 * dan mengembalikan data terstruktur ke app.js.
 */

const API_BASE_URL = 'http://localhost:3000';

/**
 * Wrapper generik untuk parsing response JSON dari backend.
 * Backend selalu mengembalikan { success, message, data? , error? }.
 * @param {Response} response
 * @returns {Promise<object>} body JSON
 * @throws {Error} jika response tidak ok atau body tidak valid
 */
async function parseApiResponse(response) {
  let body;

  try {
    body = await response.json();
  } catch {
    throw new Error('Server mengirimkan respons yang tidak valid.');
  }

  if (!response.ok || body.success === false) {
    const message = body?.message || `Permintaan gagal (HTTP ${response.status}).`;
    throw new Error(message);
  }

  return body;
}

/**
 * Mengecek status server lewat endpoint health check.
 * @returns {Promise<boolean>} true jika server online
 */
async function checkServerHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, { method: 'GET' });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * POST /generate-text
 * @param {string} prompt
 * @returns {Promise<object>} data dari backend ({ prompt, response })
 */
async function generateText(prompt) {
  const response = await fetch(`${API_BASE_URL}/generate-text`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  const body = await parseApiResponse(response);
  return body.data;
}

/**
 * POST /generate-from-image
 * @param {File} file - file gambar dari input
 * @param {string} [prompt] - instruksi tambahan opsional
 * @returns {Promise<object>} data dari backend ({ fileName, response })
 */
async function generateFromImage(file, prompt) {
  const formData = new FormData();
  formData.append('image', file);
  if (prompt && prompt.trim().length > 0) {
    formData.append('prompt', prompt.trim());
  }

  const response = await fetch(`${API_BASE_URL}/generate-from-image`, {
    method: 'POST',
    body: formData,
  });

  const body = await parseApiResponse(response);
  return body.data;
}

/**
 * POST /generate-from-document
 * @param {File} file - file dokumen dari input
 * @param {string} [prompt] - pertanyaan/instruksi tambahan opsional
 * @returns {Promise<object>} data dari backend ({ fileName, response })
 */
async function generateFromDocument(file, prompt) {
  const formData = new FormData();
  formData.append('document', file);
  if (prompt && prompt.trim().length > 0) {
    formData.append('prompt', prompt.trim());
  }

  const response = await fetch(`${API_BASE_URL}/generate-from-document`, {
    method: 'POST',
    body: formData,
  });

  const body = await parseApiResponse(response);
  return body.data;
}

/**
 * POST /generate-from-audio
 * @param {File} file - file audio dari input
 * @param {string} [prompt] - instruksi tambahan opsional
 * @returns {Promise<object>} data dari backend ({ fileName, response })
 */
async function generateFromAudio(file, prompt) {
  const formData = new FormData();
  formData.append('audio', file);
  if (prompt && prompt.trim().length > 0) {
    formData.append('prompt', prompt.trim());
  }

  const response = await fetch(`${API_BASE_URL}/generate-from-audio`, {
    method: 'POST',
    body: formData,
  });

  const body = await parseApiResponse(response);
  return body.data;
}

// Diekspos ke window agar bisa dipakai langsung oleh app.js (vanilla JS, tanpa modul/bundler)
window.AssistantAPI = {
  checkServerHealth,
  generateText,
  generateFromImage,
  generateFromDocument,
  generateFromAudio,
};
