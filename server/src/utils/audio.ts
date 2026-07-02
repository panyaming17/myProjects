import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
const CACHE_DIR = path.resolve(__dirname, '../../cache/tts');

// Ensure directories exist
[UPLOADS_DIR, CACHE_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

export function saveAudioFile(buffer: Buffer, prefix: string): string {
  const filename = `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.webm`;
  const filePath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(filePath, buffer);
  return `/api/v1/audio/upload/${filename}`;
}

export function getTtsCachePath(text: string, language: string, speed: string): string {
  const hash = crypto.createHash('md5')
    .update(`${text}|${language}|${speed}`)
    .digest('hex');
  return path.join(CACHE_DIR, `${hash}.mp3`);
}

export function getTtsCacheUrl(text: string, language: string, speed: string): string {
  const hash = crypto.createHash('md5')
    .update(`${text}|${language}|${speed}`)
    .digest('hex');
  return `/api/v1/audio/tts/${hash}.mp3`;
}

export function isTtsCached(text: string, language: string, speed: string): boolean {
  const cachePath = getTtsCachePath(text, language, speed);
  return fs.existsSync(cachePath);
}

export function saveTtsToCache(buffer: Buffer, text: string, language: string, speed: string): string {
  const cachePath = getTtsCachePath(text, language, speed);
  fs.writeFileSync(cachePath, buffer);
  return cachePath;
}

export function getUploadPath(filename: string): string {
  return path.join(UPLOADS_DIR, filename);
}
