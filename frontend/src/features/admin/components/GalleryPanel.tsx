import { useState, type FormEvent } from 'react';
import { mediaUrl } from '@/services/api';
import {
  createAlbum,
  deleteAlbum,
  deletePhoto,
  replacePhotoFile,
  updateAlbum,
  updatePhoto,
  uploadPhoto,
  type AdminAlbum,
  type AdminPhoto,
  type GalleryCategory,
  type Visibility,
} from '@/services/adminService';
import {
  dangerButtonClass,
  Field,
  FilePickButton,
  IMAGE_ACCEPT,
  inputClass,
  linkButtonClass,
  MAX_UPLOAD_HINT,
  Panel,
  primaryButtonClass,
  StatusBadge,
  VISIBILITY_LABELS,
  type RunAction,
} from './adminUi';

const CATEGORY_LABELS: Record<GalleryCategory, string> = {
  rucher: 'Rucher',
  formation: 'Formation',
  recolte: 'Récolte',
  evenement: 'Événement',
  chantier: 'Chantier',
};

const CONSENT_MESSAGE =
  'Publier cette photo sur le site ?\n\nSi des personnes sont reconnaissables, vous devez avoir leur accord écrit.';

interface GalleryPanelProps {
  albums: AdminAlbum[];
  run: RunAction;
}

export function GalleryPanel({ albums, run }: GalleryPanelProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('rucher');
  const [albumDate, setAlbumDate] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await run(
      () =>
        createAlbum({
          title: title.trim(),
          description: '',
          category,
          visibility,
          ...(albumDate ? { album_date: albumDate } : {}),
        }),
      `Album « ${title.trim()} » créé. Ajoutez-y des photos ci-dessous.`,
    );
    if (ok) {
      setTitle('');
      setAlbumDate('');
    }
  };

  return (
    <div className="space-y-6">
      <Panel title="Créer un album" description="Un album regroupe les photos d’une sortie, d’une récolte, d’une formation…">
        <form onSubmit={(event) => { void handleCreate(event); }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Field label="Titre de l’album">
              <input required maxLength={200} value={title} onChange={(e) => { setTitle(e.target.value); }} className={inputClass} />
            </Field>
          </div>
          <Field label="Type">
            <select value={category} onChange={(e) => { setCategory(e.target.value as GalleryCategory); }} className={inputClass}>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="Date (facultatif)">
            <input type="date" value={albumDate} onChange={(e) => { setAlbumDate(e.target.value); }} className={inputClass} />
          </Field>
          <Field label="Qui peut le voir ?">
            <select value={visibility} onChange={(e) => { setVisibility(e.target.value as Visibility); }} className={inputClass}>
              {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <div className="flex items-end sm:col-span-2 lg:col-span-3">
            <button type="submit" disabled={!title.trim()} className={primaryButtonClass}>
              Créer l’album
            </button>
          </div>
        </form>
      </Panel>

      {albums.length === 0 && <p className="text-sm text-ink-soft">Aucun album pour l’instant.</p>}
      {albums.map((album) => (
        <AlbumCard key={album.id} album={album} run={run} />
      ))}
    </div>
  );
}

function AlbumCard({ album, run }: { album: AdminAlbum; run: RunAction }) {
  const [files, setFiles] = useState<File[]>([]);
  const [alt, setAlt] = useState('');
  const [progress, setProgress] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (files.length === 0 || progress) return;
    let done = 0;
    for (const file of files) {
      setProgress(`Envoi ${String(done + 1)} / ${String(files.length)}…`);
      const description = files.length > 1 ? `${alt.trim()} (${String(done + 1)})` : alt.trim();
      const ok = await run(() => uploadPhoto(album.id, file, description), '');
      if (!ok) break;
      done += 1;
    }
    setProgress(null);
    if (done === files.length) {
      await run(
        () => Promise.resolve(),
        `${String(done)} photo(s) ajoutée(s), en attente. Cliquez sur « Publier » pour les afficher sur le site.`,
      );
      setFiles([]);
      setAlt('');
      setFormKey((key) => key + 1);
    }
  };

  const published = album.photos.filter((p) => p.status === 'authorized').length;

  return (
    <Panel title={album.title}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <StatusBadge tone="muted">{CATEGORY_LABELS[album.category]}</StatusBadge>
        <span className="text-xs text-ink-soft">
          {String(album.photos.length)} photo(s) · {String(published)} publiée(s)
        </span>
        <select
          aria-label={`Visibilité de l’album ${album.title}`}
          value={album.visibility}
          onChange={(e) => { void run(() => updateAlbum(album.id, { visibility: e.target.value as Visibility }), 'Visibilité de l’album mise à jour.'); }}
          className="rounded-pill border border-ink/15 bg-white px-3 py-1.5 text-sm"
        >
          {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button
          type="button"
          className={linkButtonClass}
          onClick={() => {
            const next = window.prompt('Nouveau titre de l’album :', album.title)?.trim();
            if (next && next !== album.title) void run(() => updateAlbum(album.id, { title: next }), 'Album renommé.');
          }}
        >
          Renommer
        </button>
        <button
          type="button"
          className={dangerButtonClass}
          onClick={() => {
            if (window.confirm(`Supprimer l’album « ${album.title} » et ses ${String(album.photos.length)} photo(s) ?`)) {
              void run(() => deleteAlbum(album.id), 'Album supprimé.');
            }
          }}
        >
          Supprimer l’album
        </button>
      </div>

      <form
        key={formKey}
        onSubmit={(event) => { void handleUpload(event); }}
        className="grid gap-4 rounded-xl2 bg-cream-100 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <Field label="Ajouter des photos" hint={MAX_UPLOAD_HINT}>
          <input
            required
            type="file"
            multiple
            accept={IMAGE_ACCEPT}
            onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); }}
            className="text-sm text-ink-muted file:mr-3 file:rounded-pill file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-medium file:text-honey-800"
          />
        </Field>
        <Field label="Que montre la photo ?" hint="Lu par les personnes malvoyantes. Ex. : « Cadre de couvain au rucher ».">
          <input required minLength={3} maxLength={280} value={alt} onChange={(e) => { setAlt(e.target.value); }} className={inputClass} />
        </Field>
        <button type="submit" disabled={files.length === 0 || alt.trim().length < 3 || progress !== null} className={primaryButtonClass}>
          {progress ?? 'Envoyer'}
        </button>
      </form>

      {album.photos.length > 0 && (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {album.photos.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} run={run} />
          ))}
        </ul>
      )}
    </Panel>
  );
}

function PhotoCard({ photo, run }: { photo: AdminPhoto; run: RunAction }) {
  const isPublished = photo.status === 'authorized';
  return (
    <li className="overflow-hidden rounded-xl2 border border-ink/10 bg-cream-50">
      {photo.thumbnail_path ? (
        <img src={mediaUrl(photo.thumbnail_path)} alt={photo.alt} className="aspect-[4/3] w-full bg-cream-200 object-cover" loading="lazy" />
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-cream-200 text-xs text-ink-soft">Pas d’image</div>
      )}
      <div className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm text-ink">{photo.alt}</p>
          {isPublished ? <StatusBadge tone="ok">Publiée</StatusBadge> : <StatusBadge tone="wait">En attente</StatusBadge>}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <button
            type="button"
            className={linkButtonClass}
            onClick={() => {
              if (isPublished) {
                void run(() => updatePhoto(photo.id, { status: 'pending' }), 'Photo retirée du site.');
              } else if (window.confirm(CONSENT_MESSAGE)) {
                void run(() => updatePhoto(photo.id, { status: 'authorized' }), 'Photo publiée.');
              }
            }}
          >
            {isPublished ? 'Retirer du site' : 'Publier'}
          </button>
          <button
            type="button"
            className={linkButtonClass}
            onClick={() => {
              const next = window.prompt('Que montre la photo ?', photo.alt)?.trim();
              if (next && next.length >= 3 && next !== photo.alt) void run(() => updatePhoto(photo.id, { alt: next }), 'Description modifiée.');
            }}
          >
            Modifier le texte
          </button>
          <FilePickButton
            label="Remplacer l’image"
            accept={IMAGE_ACCEPT}
            onPick={(file) => {
              void run(() => replacePhotoFile(photo.id, file), 'Image remplacée. Elle est en attente : publiez-la à nouveau.');
            }}
          />
          <button
            type="button"
            className={dangerButtonClass}
            onClick={() => {
              if (window.confirm('Supprimer définitivement cette photo ?')) void run(() => deletePhoto(photo.id), 'Photo supprimée.');
            }}
          >
            Supprimer
          </button>
        </div>
      </div>
    </li>
  );
}
