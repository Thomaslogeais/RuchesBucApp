import { useEffect, useRef, useState, type FormEvent } from 'react';
import { todayIso } from '@/features/activities/eventUtils';
import { sortAdminAlbums } from '@/features/gallery/galleryUtils';
import { ApiClientError, mediaUrl } from '@/services/api';
import {
  createAlbum,
  deleteAlbum,
  deletePhoto,
  publishAlbumPhotos,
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
  atelier: 'Atelier',
  recolte: 'Récolte',
  evenement: 'Événement',
  chantier: 'Chantier',
};

const MAX_DESCRIPTION = 500;
/** Légende : environ deux lignes sous la photo (même limite côté serveur). */
const MAX_CAPTION = 100;

const CONSENT_MESSAGE =
  'Publier cette photo sur le site ?\n\nSi des personnes sont reconnaissables, vous devez avoir leur accord écrit.';

interface GalleryPanelProps {
  albums: AdminAlbum[];
  run: RunAction;
}

export function GalleryPanel({ albums, run }: GalleryPanelProps) {
  const [formKey, setFormKey] = useState(0);
  // Album créé à l'instant : ouvert à sa place chronologique, pour y ajouter ses photos
  const [createdId, setCreatedId] = useState<number | null>(null);
  const ordered = sortAdminAlbums(albums);

  useEffect(() => {
    if (createdId === null) return;
    document.getElementById(`album-${String(createdId)}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [createdId, albums]);

  const handleCreate = async (values: AlbumValues) => {
    const ok = await run(
      async () => {
        const { id } = await createAlbum({ ...values, album_date: values.album_date ?? undefined });
        setCreatedId(id);
      },
      `Album « ${values.title} » créé. Il est ouvert ci-dessous, à sa date : ajoutez-y des photos.`,
    );
    if (ok) setFormKey((key) => key + 1);
  };

  return (
    <div className="space-y-6">
      <Panel title="Créer un album" description="Un album regroupe les photos d’une sortie, d’une récolte, d’une formation…">
        <AlbumForm key={formKey} initial={{ ...NEW_ALBUM, album_date: todayIso() }} submitLabel="Créer l’album" onSubmit={handleCreate} />
      </Panel>

      {albums.length === 0 && <p className="text-sm text-ink-soft">Aucun album pour l’instant.</p>}
      {ordered.map((album, index) => (
        <AlbumCard key={album.id} album={album} run={run} defaultOpen={createdId === null ? index === 0 : album.id === createdId} />
      ))}
    </div>
  );
}

interface AlbumValues {
  title: string;
  description: string;
  category: GalleryCategory;
  album_date: string | null;
  visibility: Visibility;
}

const NEW_ALBUM: AlbumValues = { title: '', description: '', category: 'rucher', album_date: null, visibility: 'public' };

/** Formulaire d'un album, pour la création comme pour la modification. */
function AlbumForm({
  initial = NEW_ALBUM,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: AlbumValues;
  submitLabel: string;
  onSubmit: (values: AlbumValues) => Promise<void>;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<AlbumValues>(() => ({
    title: initial.title,
    description: initial.description,
    category: initial.category,
    album_date: initial.album_date,
    visibility: initial.visibility,
  }));
  const change = (patch: Partial<AlbumValues>) => {
    setValues((current) => ({ ...current, ...patch }));
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
      }}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="sm:col-span-2">
        <Field label="Titre de l’album">
          <input required maxLength={200} value={values.title} onChange={(e) => { change({ title: e.target.value }); }} className={inputClass} />
        </Field>
      </div>
      <Field label="Type">
        <select value={values.category} onChange={(e) => { change({ category: e.target.value as GalleryCategory }); }} className={inputClass}>
          {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Field>
      <Field label="Date" hint="Classe l’album, du plus récent au plus ancien.">
        <input type="date" value={values.album_date ?? ''} onChange={(e) => { change({ album_date: e.target.value || null }); }} className={inputClass} />
      </Field>
      <div className="sm:col-span-2 lg:col-span-4">
        <Field
          label="Description de l’album (facultatif)"
          hint={`Affichée sous le titre, dans la galerie. ${String(values.description.length)} / ${String(MAX_DESCRIPTION)} caractères.`}
        >
          <textarea rows={2} maxLength={MAX_DESCRIPTION} value={values.description} onChange={(e) => { change({ description: e.target.value }); }} className={inputClass} />
        </Field>
      </div>
      <Field label="Qui peut le voir ?">
        <select value={values.visibility} onChange={(e) => { change({ visibility: e.target.value as Visibility }); }} className={inputClass}>
          {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Field>
      <div className="flex items-end gap-4 sm:col-span-2 lg:col-span-3">
        <button type="submit" disabled={!values.title.trim()} className={primaryButtonClass}>
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={linkButtonClass}>
            Annuler
          </button>
        )}
      </div>
    </form>
  );
}

/** Photo choisie, pas encore envoyée : aperçu et légende propre à cette photo. */
interface PendingPhoto {
  file: File;
  preview: string;
  caption: string;
}

function CaptionInput({ value, onChange, disabled }: { value: string; onChange: (value: string) => void; disabled?: boolean }) {
  return (
    <Field label="Légende de la photo (facultatif)" hint={`${String(value.length)} / ${String(MAX_CAPTION)} caractères (environ 2 lignes)`}>
      <textarea
        rows={2}
        maxLength={MAX_CAPTION}
        value={value}
        disabled={disabled}
        onChange={(e) => { onChange(e.target.value.replace(/\n/g, ' ')); }}
        className={inputClass}
      />
    </Field>
  );
}

function AlbumCard({ album, run, defaultOpen }: { album: AdminAlbum; run: RunAction; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState<PendingPhoto[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);

  // Libère les aperçus remplacés ou quand l'album disparaît de l'écran
  const previews = useRef<string[]>([]);
  const choose = (files: File[]) => {
    previews.current.forEach((url) => { URL.revokeObjectURL(url); });
    const next = files.map((file) => ({ file, preview: URL.createObjectURL(file), caption: '' }));
    previews.current = next.map((item) => item.preview);
    setPending(next);
  };
  useEffect(
    () => () => {
      previews.current.forEach((url) => { URL.revokeObjectURL(url); });
    },
    [],
  );

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.length === 0 || progress) return;
    // Une photo refusée n'arrête pas les autres ; seules les refusées restent à renvoyer
    const failed: PendingPhoto[] = [];
    const reasons: string[] = [];
    for (const [index, item] of pending.entries()) {
      setProgress(`Envoi ${String(index + 1)} / ${String(pending.length)}…`);
      try {
        await uploadPhoto(album.id, item.file, item.caption.trim());
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 401) {
          setProgress(null);
          await run(() => Promise.reject(error), ''); // session expirée : retour à la connexion
          return;
        }
        failed.push(item);
        reasons.push(`« ${item.file.name} » : ${error instanceof Error ? error.message : 'envoi impossible.'}`);
      }
    }
    setProgress(null);
    const sent = pending.length - failed.length;
    await run(
      () => Promise.resolve(),
      sent > 0 ? `${String(sent)} photo(s) ajoutée(s), en attente. Cliquez sur « Publier » pour les afficher sur le site.` : '',
    );
    if (failed.length > 0) {
      setPending(failed);
      const plural = failed.length > 1 ? 's' : '';
      await run(
        () => Promise.reject(new Error(`${String(failed.length)} photo${plural} non envoyée${plural} (toujours sélectionnée${plural} ci-dessous, cliquez à nouveau sur « Envoyer ») — ${reasons.join(' ; ')}`)),
        '',
      );
    } else {
      choose([]);
      setFormKey((key) => key + 1);
    }
  };

  const published = album.photos.filter((p) => p.status === 'authorized').length;
  const waiting = album.photos.length - published;

  return (
    <div id={`album-${String(album.id)}`}>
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
        {waiting > 0 && (
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => {
              if (window.confirm(`Publier les ${String(waiting)} photo(s) en attente de cet album ?\n\nSi des personnes sont reconnaissables, vous devez avoir leur accord écrit.`)) {
                void run(() => publishAlbumPhotos(album.id), `${String(waiting)} photo(s) publiée(s).`);
              }
            }}
          >
            Publier toutes les photos ({waiting})
          </button>
        )}
        <button type="button" className={linkButtonClass} aria-expanded={editing} onClick={() => { setEditing(!editing); }}>
          Modifier l’album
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
        <button
          type="button"
          className={`${linkButtonClass} sm:ml-auto`}
          aria-expanded={open}
          onClick={() => { setOpen(!open); }}
        >
          {open ? 'Masquer les photos' : 'Afficher les photos'}
        </button>
      </div>

      {album.description && !editing && <p className="text-sm text-ink-muted">{album.description}</p>}
      {editing && (
        <AlbumForm
          initial={album}
          submitLabel="Enregistrer"
          onSubmit={async (values) => {
            if (await run(() => updateAlbum(album.id, values), 'Album modifié.')) setEditing(false);
          }}
          onCancel={() => { setEditing(false); }}
        />
      )}

      {open && (
      <>
      <form
        key={formKey}
        onSubmit={(event) => { void handleUpload(event); }}
        className="space-y-4 rounded-xl2 bg-cream-100 p-4"
      >
        <Field label="Ajouter des photos" hint={MAX_UPLOAD_HINT}>
          <input
            required
            type="file"
            multiple
            disabled={progress !== null}
            accept={IMAGE_ACCEPT}
            onChange={(e) => { choose(Array.from(e.target.files ?? [])); }}
            className="text-sm text-ink-muted file:mr-3 file:rounded-pill file:border-0 file:bg-white file:px-4 file:py-2 file:text-sm file:font-medium file:text-honey-800"
          />
        </Field>
        {pending.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2">
            {pending.map((item, index) => (
              <li key={item.preview} className="flex gap-3 rounded-xl2 bg-white p-3">
                <img src={item.preview} alt={item.file.name} className="h-24 w-24 shrink-0 rounded-lg bg-cream-200 object-cover" />
                <div className="min-w-0 flex-1">
                  <CaptionInput
                    value={item.caption}
                    disabled={progress !== null}
                    onChange={(caption) => {
                      setPending((items) => items.map((other, i) => (i === index ? { ...other, caption } : other)));
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        <button type="submit" disabled={pending.length === 0 || progress !== null} className={primaryButtonClass}>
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
      </>
      )}
    </Panel>
    </div>
  );
}

function PhotoCard({ photo, run }: { photo: AdminPhoto; run: RunAction }) {
  const isPublished = photo.status === 'authorized';
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <li className="overflow-hidden rounded-xl2 border border-ink/10 bg-cream-50">
      {photo.thumbnail_path ? (
        <img src={mediaUrl(photo.thumbnail_path)} alt={photo.alt} className="aspect-[4/3] w-full bg-cream-200 object-cover" loading="lazy" />
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-cream-200 text-xs text-ink-soft">Pas d’image</div>
      )}
      <div className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0 break-words text-sm text-ink">{photo.caption}</p>
          {isPublished ? <StatusBadge tone="ok">Publiée</StatusBadge> : <StatusBadge tone="wait">En attente</StatusBadge>}
        </div>
        {draft !== null && (
          <form
            className="space-y-2"
            onSubmit={(event) => {
              event.preventDefault();
              void run(() => updatePhoto(photo.id, { caption: draft.trim() || null }), 'Légende enregistrée.').then((ok) => {
                if (ok) setDraft(null);
              });
            }}
          >
            <CaptionInput value={draft} onChange={setDraft} />
            <div className="flex items-center gap-4">
              <button type="submit" disabled={draft.length > MAX_CAPTION} className={primaryButtonClass}>
                Enregistrer
              </button>
              <button type="button" onClick={() => { setDraft(null); }} className={linkButtonClass}>
                Annuler
              </button>
            </div>
          </form>
        )}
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
            aria-expanded={draft !== null}
            onClick={() => { setDraft(draft === null ? (photo.caption ?? '') : null); }}
          >
            {photo.caption ? 'Modifier la légende' : 'Ajouter une légende'}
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
