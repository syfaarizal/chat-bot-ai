import fs from 'fs';
import {
  generateTextResponse,
  generateImageResponse,
  generateDocumentResponse,
  generateAudioResponse,
} from '../services/geminiService.js';

function safeUnlink(filePath) {
  if (!filePath) return;
  fs.unlink(filePath, () => {});
}

async function generateText(req, res) {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Field "prompt" wajib diisi dan harus berupa string.',
      });
    }

    const result = await generateTextResponse(prompt);

    return res.status(200).json({
      success: true,
      message: 'Berhasil menghasilkan respons teks.',
      data: {
        prompt,
        response: result,
      },
    });
  } catch (error) {
    console.error('[chatbotController] generateText error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memproses permintaan teks.',
      error: error.message,
    });
  }
}

async function generateFromImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File gambar tidak ditemukan. Gunakan field "image".',
      });
    }

    const { path: filePath, mimetype } = req.file;
    const { prompt } = req.body;

    const result = await generateImageResponse(filePath, mimetype, prompt);

    return res.status(200).json({
      success: true,
      message: 'Berhasil menganalisis gambar.',
      data: {
        fileName: req.file.originalname,
        response: result,
      },
    });
  } catch (error) {
    safeUnlink(req.file?.path);
    console.error('[chatbotController] generateFromImage error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menganalisis gambar.',
      error: error.message,
    });
  }
}

async function generateFromDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File dokumen tidak ditemukan. Gunakan field "document".',
      });
    }

    const { path: filePath, mimetype } = req.file;
    const { prompt } = req.body;

    const result = await generateDocumentResponse(filePath, mimetype, prompt);

    return res.status(200).json({
      success: true,
      message: 'Berhasil menganalisis dokumen.',
      data: {
        fileName: req.file.originalname,
        response: result,
      },
    });
  } catch (error) {
    safeUnlink(req.file?.path);
    console.error('[chatbotController] generateFromDocument error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menganalisis dokumen.',
      error: error.message,
    });
  }
}

async function generateFromAudio(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File audio tidak ditemukan. Gunakan field "audio".',
      });
    }

    const { path: filePath, mimetype } = req.file;
    const { prompt } = req.body;

    const result = await generateAudioResponse(filePath, mimetype, prompt);

    return res.status(200).json({
      success: true,
      message: 'Berhasil menganalisis audio.',
      data: {
        fileName: req.file.originalname,
        response: result,
      },
    });
  } catch (error) {
    safeUnlink(req.file?.path);
    console.error('[chatbotController] generateFromAudio error:', error);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menganalisis audio.',
      error: error.message,
    });
  }
}

export {
  generateText,
  generateFromImage,
  generateFromDocument,
  generateFromAudio,
};
