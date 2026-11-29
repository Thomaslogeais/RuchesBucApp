/**
 * Fichiers dans R2 (binding FILES). Mêmes clés que l'ancienne version : les fichiers déjà
 * envoyés restent valables sans rien déplacer.
 *   public/gallery/<nom>   public/site/<nom>   private/<nom>
 * Les noms sont générés par le serveur (aléatoires), jamais fournis par un visiteur.
 */

export const PUBLIC_FOLDERS = ['gallery', 'site'] as const;
export type PublicFolder = (typeof PUBLIC_FOLDERS)[number];

// Nom simple : pas de séparateur, pas de "..", pas de chemin absolu
const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9._ -]{0,120}$/;
// Noms générés pour les images publiées : 32 caractères hexadécimaux + .jpg
export const MEDIA_NAME = /^[0-9a-f]{32}\.jpg$/;

function checkName(name: string): string {
  if (!SAFE_NAME.test(name) || name.includes('..')) {
    throw new Error(`Nom de fichier refusé : ${JSON.stringify(name)}`);
  }
  return name;
}

export function isPublicFolder(folder: string): folder is PublicFolder {
  return (PUBLIC_FOLDERS as readonly string[]).includes(folder);
}

export function publicKey(folder: PublicFolder, name: string): string {
  return `public/${folder}/${checkName(name)}`;
}

export function privateKey(name: string): string {
  return `private/${checkName(name)}`;
}

/** Chemin servi aux visiteurs pour une image publiée. */
export function publicMediaPath(folder: PublicFolder, name: string): string {
  return `/media/${folder}/${name}`;
}

/** Nom aléatoire (128 bits) : aucun nom d'origine n'est conservé ni servi. */
export function randomName(extension: '.jpg' | '.pdf'): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('') + extension;
}

/** Supprime une image publique à partir de son chemin /media/<dossier>/<nom> (ignore tout autre format). */
export async function deletePublicMedia(bucket: R2Bucket, path: string | null | undefined): Promise<void> {
  if (!path) return;
  const parts = path.split('/');
  // Forme attendue : ["", "media", "<dossier>", "<nom>"]
  const [empty, media, folder, name] = parts;
  if (parts.length !== 4 || empty !== '' || media !== 'media' || !folder || !name || !isPublicFolder(folder)) return;
  if (!MEDIA_NAME.test(name)) return;
  await bucket.delete(publicKey(folder, name));
}

/** Supprime un document privé par son nom stocké en base (ignore un nom invalide). */
export async function deletePrivateFile(bucket: R2Bucket, name: string | null | undefined): Promise<void> {
  if (!name || !SAFE_NAME.test(name) || name.includes('..')) return;
  await bucket.delete(privateKey(name));
}
