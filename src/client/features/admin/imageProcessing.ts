/**
 * Préparation des photos dans le navigateur de l'admin, AVANT l'envoi.
 * Le serveur (Cloudflare Worker) ne peut pas traiter d'image : c'est fait ici.
 * - orientation corrigée (photos de téléphone prises en portrait) ;
 * - largeur réduite (1 920 px pour la photo, 480 px pour la miniature) ;
 * - réencodage en JPEG : toutes les métadonnées sont effacées (appareil, date, position GPS).
 * Le serveur revérifie ensuite le format, les dimensions et l'absence de métadonnées.
 */

export const MAX_IMAGE_WIDTH = 1920;
export const THUMBNAIL_WIDTH = 480;
const MAX_IMAGE_HEIGHT = 4000;
// Photo d'origine : on accepte plus large que la limite du serveur, puisqu'elle est réduite ici
const MAX_SOURCE_BYTES = 40 * 1024 * 1024;

export class ImagePreparationError extends Error {}

/** Taille cible en gardant les proportions, sans jamais agrandir. */
export function targetSize(width: number, height: number, maxWidth: number, maxHeight = MAX_IMAGE_HEIGHT) {
  const ratio = Math.min(1, maxWidth / width, maxHeight / height);
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) };
}

async function encodeJpeg(source: ImageBitmap, maxWidth: number, quality: number): Promise<File> {
  const size = targetSize(source.width, source.height, maxWidth);
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext('2d');
  if (!context) throw new ImagePreparationError('Votre navigateur ne permet pas de préparer la photo.');
  // Fond blanc : une image PNG transparente ne devient pas noire en JPEG
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, size.width, size.height);
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, size.width, size.height);
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', quality);
  });
  if (!blob) throw new ImagePreparationError('La photo n’a pas pu être préparée.');
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}

async function decode(file: File): Promise<ImageBitmap> {
  if (file.size > MAX_SOURCE_BYTES) {
    throw new ImagePreparationError('Photo trop lourde (40 Mo maximum).');
  }
  try {
    // « from-image » applique l'orientation enregistrée par l'appareil photo
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Un JPEG peut aussi échouer (fichier abîmé, mémoire saturée) : ne pas parler de format à tort
    throw new ImagePreparationError(
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
        ? 'La photo n’a pas pu être lue (fichier abîmé ou mémoire du navigateur saturée). Réessayez, ou envoyez-la seule.'
        : 'Format non pris en charge (HEIC, RAW…) : utilisez une photo JPEG, PNG ou WebP.',
    );
  }
}

/** Photo de galerie : version réduite + miniature. */
export async function prepareGalleryPhoto(file: File): Promise<{ photo: File; thumbnail: File }> {
  const bitmap = await decode(file);
  try {
    return {
      photo: await encodeJpeg(bitmap, MAX_IMAGE_WIDTH, 0.85),
      thumbnail: await encodeJpeg(bitmap, THUMBNAIL_WIDTH, 0.8),
    };
  } finally {
    bitmap.close();
  }
}

/** Image de page : version réduite seulement. */
export async function preparePageImage(file: File): Promise<File> {
  const bitmap = await decode(file);
  try {
    return await encodeJpeg(bitmap, MAX_IMAGE_WIDTH, 0.85);
  } finally {
    bitmap.close();
  }
}
