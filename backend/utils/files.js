const path = require('path');

const FILES_DIR = path.join(__dirname, '..', 'files');
const IMAGES_DIR = path.join(__dirname, '..', 'images');

// busboy отдаёт имя файла в latin1: без перекодировки кириллица превращается в «кракозябры»
function decodeOriginalName(name) {
  const decoded = Buffer.from(name, 'latin1').toString('utf8');
  return decoded.includes('\uFFFD') ? name : decoded;
}

// возвращает путь строго внутри dir или null
function safeFilePath(dir, name) {
  if (!name || name === '.' || name === '..' || /[\\/\0]/.test(name)) return null;
  return path.join(dir, name);
}

module.exports = { FILES_DIR, IMAGES_DIR, decodeOriginalName, safeFilePath };
