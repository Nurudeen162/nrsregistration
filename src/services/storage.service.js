import multer from 'multer';
import path from 'path';
import { config } from '../config/index.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random()*1e9);
    cb(null, unique + '-' + file.originalname);
  }
});

export const upload = multer({
  storage,
  limits: { fileSize: config.uploadMaxBytes },
  fileFilter: (req, file, cb) => {
    if (config.allowedUploadMime.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type'));
  }
})