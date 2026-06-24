import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = 'gemini-2.5-flash';

if (!GEMINI_API_KEY) {
  console.warn(
    '[geminiService] GEMINI_API_KEY tidak ditemukan di .env. Pastikan sudah diset sebelum melakukan request ke Gemini.'
  );
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

function fileToBase64(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return fileBuffer.toString('base64');
}

function cleanupFile(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.warn(`[geminiService] Gagal menghapus file sementara: ${filePath}`, err.message);
    }
  });
}

async function generateTextResponse(prompt) {
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  return response.text;
}

async function generateImageResponse(filePath, mimeType, prompt) {
  const base64Data = fileToBase64(filePath);

  const instruction =
    prompt && prompt.trim().length > 0
      ? prompt
      : 'Deskripsikan dan jelaskan secara detail isi gambar ini.';

  const contents = [
    {
      role: 'user',
      parts: [
        { text: instruction },
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
      ],
    },
  ];

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
  });

  cleanupFile(filePath);

  return response.text;
}

async function generateDocumentResponse(filePath, mimeType, prompt) {
  const base64Data = fileToBase64(filePath);

  const instruction =
    prompt && prompt.trim().length > 0
      ? prompt
      : 'Baca dan rangkum isi dokumen ini secara jelas dan terstruktur.';

  const contents = [
    {
      role: 'user',
      parts: [
        { text: instruction },
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
      ],
    },
  ];

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
  });

  cleanupFile(filePath);

  return response.text;
}

async function generateAudioResponse(filePath, mimeType, prompt) {
  const base64Data = fileToBase64(filePath);

  const instruction =
    prompt && prompt.trim().length > 0
      ? prompt
      : 'Transkripsikan audio ini, lalu berikan ringkasan singkat mengenai isinya.';

  const contents = [
    {
      role: 'user',
      parts: [
        { text: instruction },
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
      ],
    },
  ];

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents,
  });

  cleanupFile(filePath);

  return response.text;
}

export {
  generateTextResponse,
  generateImageResponse,
  generateDocumentResponse,
  generateAudioResponse,
};
