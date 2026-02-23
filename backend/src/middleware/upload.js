import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { ApiError } from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');
const maxFileSize = Number(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // 5MB

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname) || '.bin';
    const safeName = `${file.fieldname}-${uniqueSuffix}${ext}`;
    cb(null, safeName);
  },
});

const imageFilter = (req, file, cb) => {
  const allowed = /^image\/(jpeg|png|gif|webp)$/i;
  if (allowed.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only images (jpeg, png, gif, webp) are allowed'), false);
  }
};

const documentFilter = (req, file, cb) => {
  const allowed = /^(application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document)|image\/(jpeg|png|gif|webp))$/i;
  if (allowed.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only PDF, DOC, DOCX, or images are allowed'), false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: maxFileSize },
  fileFilter: imageFilter,
});

/** Single file upload for avatar (field name: avatar) */
export const uploadAvatar = upload.single('avatar');

/** Single file upload for lab report (field name: labReport) - allows PDF, DOC, DOCX, images */
export const uploadLabReport = multer({
  storage,
  limits: { fileSize: maxFileSize },
  fileFilter: documentFilter,
}).single('labReport');
