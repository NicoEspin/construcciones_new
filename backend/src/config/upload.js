import multer from 'multer';
import path from 'path';
import fs from 'fs';

/**
 * Configuración de subida de archivos (comprobantes)
 *
 * Decisiones técnicas:
 * - Guardamos archivos en disco (carpeta local) para MVP
 * - Estructura: uploads/receipts/
 * - Nombre de archivo: timestamp-originalName
 * - En el futuro se puede reemplazar por S3 u otro storage sin cambiar el resto del código
 */

// Asegurar que la carpeta exista
const uploadsRoot = path.join(process.cwd(), 'uploads');
const receiptsDir = path.join(uploadsRoot, 'receipts');

if (!fs.existsSync(uploadsRoot)) {
  fs.mkdirSync(uploadsRoot);
}

if (!fs.existsSync(receiptsDir)) {
  fs.mkdirSync(receiptsDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, receiptsDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-');
    cb(null, `${timestamp}-${base}${ext}`);
  }
});

// Filtro para permitir imágenes y PDFs
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf'
  ];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos de imagen (JPG, PNG, GIF, WEBP) o PDF'));
  }
};

export const uploadReceipt = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB (aumentado para PDFs)
  }
});

// Configuración para avatares
const avatarsDir = path.join(uploadsRoot, 'avatars');

if (!fs.existsSync(avatarsDir)) {
  fs.mkdirSync(avatarsDir, { recursive: true });
}

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, avatarsDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '-');
    cb(null, `${timestamp}-${base}${ext}`);
  }
});

// Filtro solo para imágenes (no PDFs para avatares)
const avatarFileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp'
  ];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos de imagen (JPG, PNG, GIF, WEBP)'));
  }
};

export const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: avatarFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB para avatares
  }
});


