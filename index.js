import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import chatbotRoutes from './routes/chatbotRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), 'public')));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Assistant API is running.',
    endpoints: [
      'POST /generate-text',
      'POST /generate-from-image',
      'POST /generate-from-document',
      'POST /generate-from-audio',
    ],
  });
});

app.use('/', chatbotRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

app.use((err, req, res, next) => {
  console.error('[index] Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error.',
    error: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 AI Assistant API is running on http://localhost:${PORT}`);
});
