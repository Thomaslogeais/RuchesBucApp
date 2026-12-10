import { useState, type FormEvent } from 'react';
import { formatDateFr, todayIso } from '@/features/activities/eventUtils';
import {
  addNewsPhoto,
  createNews,
  deleteNews,
  deleteNewsPhoto,
  updateNews,
  type AdminNews,
  type AdminNewsInput,
} from '@/services/adminService';
import type { Visibility } from '@/services/adminService';
import {
  dangerButtonClass,
  Field,
  FilePickButton,
  IMAGE_ACCEPT,
  inputClass,
  linkButtonClass,
  Panel,
  primaryButtonClass,
  StatusBadge,
  VISIBILITY_LABELS,
  type RunAction,
} from './adminUi';

/** Actualités : publiques (les 3 dernières sur l'accueil), réservées aux adhérents, ou brouillon. */
export function NewsPanel({ news, run }: { news: AdminNews[]; run: RunAction }) {
  const [editing, setEditing] = useState<AdminNews | null>(null);
  const [formKey, setFormKey] = useState(0);

  const close = () => {
    setEditing(null);
    setFormKey((key) => key + 1);
  };

  return (
    <div className="space-y-6">
      <Panel
        title={editing ? `Modifier « ${editing.title} »` : 'Ajouter une actualité'}
        description="Publique : les 3 dernières s’affichent sur l’accueil du site. Adhérents : visibles dans l’espace adhérents."
      >
        <NewsForm
          key={`${String(editing?.id ?? 'new')}-${String(formKey)}`}
          initial={editing}
          onCancel={editing ? close : undefined}
          onSubmit={async (values) => {
            const ok = editing
              ? await run(() => updateNews(editing.id, values), 'Actualité modifiée.')
              : await run(() => createNews(values), `Actualité « ${values.title} » ajoutée.`);
            if (ok) close();
          }}
        />
      </Panel>

      <Panel title={`Actualités (${String(news.length)})`}>
        {news.length === 0 ? (
          <p className="text-sm text-ink-soft">Aucune actualité pour l’instant.</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {news.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                <div className="min-w-[12rem] flex-1">
                  <p className="font-medium text-ink">{item.title}</p>
                  <p className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                    {formatDateFr(item.news_date)}
                    <StatusBadge tone={item.visibility === 'public' ? 'ok' : 'wait'}>{VISIBILITY_LABELS[item.visibility]}</StatusBadge>
                  </p>
                  {item.photos.map((photo) => (
                    <p key={photo.id} className="mt-1 flex flex-wrap gap-x-3 text-sm text-ink-muted">
                      Photo : {photo.alt}
                      <button
                        type="button"
                        className={dangerButtonClass}
                        onClick={() => {
                          if (window.confirm('Supprimer cette photo ?')) void run(() => deleteNewsPhoto(photo.id), 'Photo supprimée.');
                        }}
                      >
                        Supprimer la photo
                      </button>
                    </p>
                  ))}
                </div>
                <FilePickButton
                  label="Ajouter une photo"
                  accept={IMAGE_ACCEPT}
                  onPick={(file) => {
                    const alt = window.prompt('Que montre la photo ? (accord écrit des personnes reconnaissables nécessaire)')?.trim();
                    if (alt && alt.length >= 3) void run(() => addNewsPhoto(item.id, file, alt), 'Photo ajoutée.');
                  }}
                />
                <button
                  type="button"
                  className={linkButtonClass}
                  onClick={() => {
                    setEditing(item);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Modifier
                </button>
                <button
                  type="button"
                  className={dangerButtonClass}
                  onClick={() => {
                    if (window.confirm(`Supprimer « ${item.title} » ?`)) {
                      void run(() => deleteNews(item.id), 'Actualité supprimée.').then((ok) => {
                        if (ok && editing?.id === item.id) close();
                      });
                    }
                  }}
                >
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function NewsForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial: AdminNews | null;
  onSubmit: (values: AdminNewsInput) => Promise<void>;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [newsDate, setNewsDate] = useState(initial?.news_date ?? todayIso());
  const [visibility, setVisibility] = useState<Visibility>(initial?.visibility ?? 'members');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    await onSubmit({ title: title.trim(), body: body.trim(), news_date: newsDate, visibility });
    setSending(false);
  };

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      className="grid gap-4 sm:grid-cols-3"
    >
      <div className="sm:col-span-2">
        <Field label="Titre">
          <input required maxLength={200} value={title} onChange={(e) => { setTitle(e.target.value); }} className={inputClass} />
        </Field>
      </div>
      <Field label="Date">
        <input required type="date" value={newsDate} onChange={(e) => { setNewsDate(e.target.value); }} className={inputClass} />
      </Field>
      <Field label="Qui peut la voir ?">
        <select value={visibility} onChange={(e) => { setVisibility(e.target.value as Visibility); }} className={inputClass}>
          {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </Field>
      <div className="sm:col-span-3">
        <Field label="Texte">
          <textarea rows={5} maxLength={5000} value={body} onChange={(e) => { setBody(e.target.value); }} className={inputClass} />
        </Field>
      </div>
      <div className="flex items-center gap-4 sm:col-span-3">
        <button type="submit" disabled={sending || !title.trim() || !newsDate} className={primaryButtonClass}>
          {sending ? 'Enregistrement…' : 'Enregistrer'}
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
