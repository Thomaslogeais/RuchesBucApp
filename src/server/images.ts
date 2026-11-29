import { ApiError } from './errors';

/**
 * Vérification d'une image JPEG envoyée par le navigateur de l'admin.
 * Le navigateur a déjà redimensionné et réencodé la photo (pas de traitement d'image ici :
 * limite de 10 ms de CPU). Le serveur ne lui fait pas confiance pour autant : il lit
 * l'en-tête du fichier (parcours des segments, très rapide) pour :
 * - confirmer que c'est un vrai JPEG ;
 * - obtenir ses vraies dimensions ;
 * - refuser toute métadonnée EXIF (dont la position GPS) ou XMP restante.
 */

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 1920;
export const MAX_THUMBNAIL_WIDTH = 480;
const MAX_IMAGE_HEIGHT = 4000;

export interface JpegInfo {
  width: number;
  height: number;
}

const unsupported = (message: string) => new ApiError(415, 'unsupported_media', message);

function startsWithAscii(bytes: Uint8Array, offset: number, text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    if (bytes[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

/** Lit les dimensions d'un JPEG et vérifie l'absence de métadonnées. Lance une ApiError sinon. */
export function inspectJpeg(bytes: Uint8Array): JpegInfo {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw unsupported('Fichier image invalide : JPEG attendu.');
  }
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) throw unsupported('Fichier image invalide ou corrompu.');
    const marker = bytes[offset + 1] ?? 0;
    // Octets de remplissage 0xFF
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    // Marqueurs sans longueur
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break; // fin d'image ou début des données : plus d'en-tête
    const length = ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0);
    if (length < 2 || offset + 2 + length > bytes.length) throw unsupported('Fichier image invalide ou corrompu.');
    const data = offset + 4;

    // APP1 = EXIF (appareil, date, position GPS) ou XMP : interdit dans une photo publiée
    if (marker === 0xe1 && (startsWithAscii(bytes, data, 'Exif') || startsWithAscii(bytes, data, 'http://ns.adobe.com/xap'))) {
      throw unsupported('La photo contient encore des métadonnées (EXIF/GPS). Renvoyez-la depuis l’administration.');
    }
    // SOF0..SOF15 (hors DHT, JPG, DAC) : dimensions de l'image
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = ((bytes[data + 1] ?? 0) << 8) | (bytes[data + 2] ?? 0);
      const width = ((bytes[data + 3] ?? 0) << 8) | (bytes[data + 4] ?? 0);
      if (!width || !height) throw unsupported('Fichier image invalide : dimensions absentes.');
      return { width, height };
    }
    offset += 2 + length;
  }
  throw unsupported('Fichier image invalide : dimensions introuvables.');
}

/** Lit un fichier envoyé (multipart) et vérifie taille, format et largeur maximale. */
export async function readJpegUpload(value: unknown, maxWidth: number): Promise<{ bytes: Uint8Array; info: JpegInfo }> {
  if (!(value instanceof File)) throw new ApiError(422, 'validation_error', 'Fichier image manquant.');
  if (value.size > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, 'file_too_large', 'Le fichier dépasse la taille maximale autorisée (10 Mo).');
  }
  const bytes = new Uint8Array(await value.arrayBuffer());
  const info = inspectJpeg(bytes);
  if (info.width > maxWidth || info.height > MAX_IMAGE_HEIGHT) {
    throw unsupported('Image trop grande : elle doit être réduite par l’administration avant l’envoi.');
  }
  return { bytes, info };
}

const PDF_MAGIC = '%PDF-';

/** Lit un PDF envoyé : extension .pdf, contenu commençant par %PDF-, 10 Mo maximum. */
export async function readPdfUpload(value: unknown): Promise<Uint8Array> {
  if (!(value instanceof File)) throw new ApiError(422, 'validation_error', 'Fichier PDF manquant.');
  if (value.size > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, 'file_too_large', 'Le fichier dépasse la taille maximale autorisée (10 Mo).');
  }
  const bytes = new Uint8Array(await value.arrayBuffer());
  if (!value.name.toLowerCase().endsWith('.pdf') || !startsWithAscii(bytes, 0, PDF_MAGIC)) {
    throw unsupported('Seuls les documents PDF valides sont acceptés.');
  }
  return bytes;
}
