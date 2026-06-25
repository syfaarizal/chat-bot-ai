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
        message: 'The "prompt" field is required and must be a string.',
      });
    }

    const result = await generateTextResponse(prompt);

    return res.status(200).json({
      success: true,
      message: 'Text response generated successfully.',
      data: {
        prompt,
        response: result,
      },
    });
  } catch (error) {
    console.error('[chatbotController] generateText error:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while processing the text request.',
      error: error.message,
    });
  }
}

async function generateFromImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Image file not found. Use the "image" field.',
      });
    }

    const { path: filePath, mimetype } = req.file;
    const { prompt } = req.body;

    const result = await generateImageResponse(filePath, mimetype, prompt);

    return res.status(200).json({
      success: true,
      message: 'Image analyzed successfully.',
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
      message: 'An error occurred while analyzing the image.',
      error: error.message,
    });
  }
}

async function generateFromDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Document file not found. Use the "document" field.',
      });
    }

    const { path: filePath, mimetype } = req.file;
    const { prompt } = req.body;

    const result = await generateDocumentResponse(filePath, mimetype, prompt);

    return res.status(200).json({
      success: true,
      message: 'Document analyzed successfully.',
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
      message: 'An error occurred while analyzing the document.',
      error: error.message,
    });
  }
}

async function generateFromAudio(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Audio file not found. Use the "audio" field.',
      });
    }

    const { path: filePath, mimetype } = req.file;
    const { prompt } = req.body;

    const result = await generateAudioResponse(filePath, mimetype, prompt);

    return res.status(200).json({
      success: true,
      message: 'Audio analyzed successfully.',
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
      message: 'An error occurred while analyzing the audio.',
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
