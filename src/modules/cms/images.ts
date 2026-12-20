import 'server-only';
import sharp from 'sharp';
import { ContentError, maxBytes } from './model';

export async function encodePhoto(file: File) {
  if (file.size > maxBytes) throw new ContentError('Photo trop lourde. Limite de 4 Mo.');
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000, failOn: 'warning' });
    const data = await image.metadata();
    if (!['jpeg','png','webp'].includes(data.format) || (data.pages ?? 1) !== 1) {
      throw new ContentError('Choisissez une photo JPEG, PNG ou WebP sans animation.');
    }
    return await image.rotate().resize(2000, 2000, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer();
  } catch (error) {
    if (error instanceof ContentError) throw error;
    throw new ContentError('Image illisible ou trop grande. Limite de 40 mégapixels.');
  }
}
