import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  generateText,
  generateFromImage,
  generateFromDocument,
  generateFromAudio,
} from '../controllers/chatbotController.js';

const router = express.Router();

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

function imageFileFilter(req, file, cb) {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Hanya file gambar yang diperbolehkan.'));
  }
}

function documentFileFilter(req, file, cb) {
  const allowedMimeTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'text/csv',
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Gunakan PDF, DOC, DOCX, TXT, atau CSV.'));
  }
}

function audioFileFilter(req, file, cb) {
  if (file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Hanya file audio yang diperbolehkan.'));
  }
}

const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

const uploadDocument = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
});

const uploadAudio = multer({
  storage,
  fileFilter: audioFileFilter,
  limits: { fileSize: 25 * 1024 * 1024 },
});

function handleUpload(uploadMiddleware, fieldName) {
  return (req, res, next) => {
    uploadMiddleware.single(fieldName)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({
          success: false,
          message: `Upload gagal: ${err.message}`,
        });
      } else if (err) {
        return res.status(400).json({
          success: false,
          message: err.message || 'Upload file gagal.',
        });
      }
      next();
    });
  };
}

router.post('/generate-text', generateText);

router.post('/generate-from-image', handleUpload(uploadImage, 'image'), generateFromImage);

router.post(
  '/generate-from-document',
  handleUpload(uploadDocument, 'document'),
  generateFromDocument
);

router.post('/generate-from-audio', handleUpload(uploadAudio, 'audio'), generateFromAudio);

export default router;
