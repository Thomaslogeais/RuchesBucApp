import { useState, type FormEvent } from 'react';
import { MEMBER_SECTIONS, type MemberSection } from '@/data/member-sections';
import {
  deleteResource,
  replaceResourceFile,
  updateResource,
  uploadResource,
  type AdminResource,
  type ResourceCategory,
  type Visibility,
} from '@/services/adminService';
import {
  dangerButtonClass,
  Field,
  FilePickButton,
  inputClass,
  linkButtonClass,
  Panel,
  PDF_ACCEPT,
  primaryButtonClass,
  StatusBadge,
  VISIBILITY_LABELS,
  type RunAction,
} from './adminUi';

type Kind = 'pdf' | 'video' | 'external-link';

const KIND_LABELS: Record<Kind, string> = {
  pdf: 'Document PDF',
  video: 'Vidéo (lien)',
  'external-link': 'Lien internet',
};
const SEASON = /^\d{4}-\d{4}$/;

const CATEGORY_LABELS: Record<ResourceCategory, string> = {
  documentation: 'Documentation (statuts, comptes rendus…)',
  guides: 'Guides pratiques',
  livres: 'Livres',
  videos: 'Vidéos',
  liens: 'Liens',
};

interface DocumentsPanelProps {
  resources: AdminResource[];
  run: RunAction;
}

export function DocumentsPanel({ resources, run }: DocumentsPanelProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('documentation');
  const [visibility, setVisibility] = useState<Visibility>('members');
  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState<Kind>('pdf');
  const [url, setUrl] = useState('');
  const [section, setSection] = useState<MemberSection | ''>('');
  const [season, setSeason] = useState('');
  const [formKey, setFormKey] = useState(0);
  const [sending, setSending] = useState(false);

  const ready = kind === 'pdf' ? file !== null : url.trim().startsWith('https://');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ready || sending) return;
    const form = new FormData();
    form.append('title', title.trim());
    form.append('category', category);
    form.append('type', kind);
    form.append('visibility', visibility);
    if (description.trim()) form.append('description', description.trim());
    if (section) form.append('member_section', section);
    if (season.trim()) form.append('season', season.trim());
    if (kind === 'pdf') {
      if (file) form.append('file', file);
    } else {
      form.append('external_url', url.trim());
    }
    setSending(true);
    const ok = await run(() => uploadResource(form), `Document « ${title.trim()} » ajouté.`);
    setSending(false);
    if (ok) {
      setTitle('');
      setDescription('');
      setFile(null);
      setUrl('');
      setFormKey((key) => key + 1);
    }
  };

  return (
    <div className="space-y-6">
      <Panel
        title="Ajouter un document ou un lien"
        description="« Adhérents » : visible uniquement dans l’espace adhérents. « Public » : téléchargeable par tous."
      >
        <form
          key={formKey}
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field label="Titre du document">
            <input
              required
              maxLength={200}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
              }}
              className={inputClass}
            />
          </Field>
          <Field label="Nature">
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value as Kind);
              }}
              className={inputClass}
            >
              {Object.entries(KIND_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Rubrique de l’espace adhérents">
            <select
              value={section}
              onChange={(e) => {
                setSection(e.target.value as MemberSection | '');
              }}
              className={inputClass}
            >
              <option value="">Archives et ressources (par défaut)</option>
              {MEMBER_SECTIONS.filter(({ id }) => id !== 'archives').map(({ id, title: label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Saison (facultatif)" hint="Par exemple 2026-2027.">
            <input
              pattern="\d{4}-\d{4}"
              value={season}
              onChange={(e) => {
                setSeason(e.target.value);
              }}
              className={inputClass}
            />
          </Field>
          {kind !== 'pdf' && (
            <Field label="Adresse du lien" hint="Elle doit commencer par https://">
              <input
                required
                type="url"
                maxLength={500}
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                }}
                className={inputClass}
              />
            </Field>
          )}
          {kind === 'pdf' && (
            <Field label="Fichier PDF" hint="PDF uniquement, 10 Mo maximum.">
              <input
                required
                type="file"
                accept={PDF_ACCEPT}
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                }}
                className="text-sm text-ink-muted file:mr-3 file:rounded-pill file:border-0 file:bg-honey-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-honey-800"
              />
            </Field>
          )}
          <Field label="Rubrique de la page Ressources">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as ResourceCategory);
              }}
              className={inputClass}
            >
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Qui peut le voir ?">
            <select
              value={visibility}
              onChange={(e) => {
                setVisibility(e.target.value as Visibility);
              }}
              className={inputClass}
            >
              {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description (facultatif)">
              <textarea
                rows={2}
                maxLength={2000}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                }}
                className={inputClass}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={sending || !ready || !title.trim()}
              className={primaryButtonClass}
            >
              {sending ? 'Envoi en cours…' : 'Ajouter'}
            </button>
          </div>
        </form>
      </Panel>

      <Panel title={`Documents existants (${String(resources.length)})`}>
        {resources.length === 0 ? (
          <p className="text-sm text-ink-soft">Aucun document pour l’instant.</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {resources.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                <div className="min-w-[12rem] flex-1">
                  <p className="font-medium text-ink">{r.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {r.is_available ? (
                      <StatusBadge tone="ok">PDF présent</StatusBadge>
                    ) : r.external_url ? (
                      <StatusBadge tone="ok">Lien</StatusBadge>
                    ) : (
                      <StatusBadge tone="wait">Aucun fichier</StatusBadge>
                    )}
                    {r.season && <span className="text-xs text-ink-soft">Saison {r.season}</span>}
                    <span className="text-xs text-ink-soft">
                      {CATEGORY_LABELS[r.category].split(' (')[0]}
                    </span>
                  </div>
                </div>
                <select
                  aria-label={`Visibilité de ${r.title}`}
                  value={r.visibility}
                  onChange={(e) => {
                    void run(
                      () => updateResource(r.id, { visibility: e.target.value as Visibility }),
                      'Visibilité mise à jour.',
                    );
                  }}
                  className="rounded-pill border border-ink/15 bg-white px-3 py-1.5 text-sm"
                >
                  {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={linkButtonClass}
                  onClick={() => {
                    const next = window.prompt('Nouveau titre du document :', r.title)?.trim();
                    if (next && next !== r.title)
                      void run(() => updateResource(r.id, { title: next }), 'Titre modifié.');
                  }}
                >
                  Renommer
                </button>
                <select
                  aria-label={`Rubrique adhérents de ${r.title}`}
                  value={r.member_section ?? 'archives'}
                  onChange={(e) => {
                    void run(
                      () =>
                        updateResource(r.id, { member_section: e.target.value as MemberSection }),
                      'Rubrique mise à jour.',
                    );
                  }}
                  className="rounded-pill border border-ink/15 bg-white px-3 py-1.5 text-sm"
                >
                  {MEMBER_SECTIONS.map(({ id, title: label }) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={linkButtonClass}
                  onClick={() => {
                    const next = window
                      .prompt(
                        'Saison (par exemple 2026-2027), ou vide pour la retirer :',
                        r.season ?? '',
                      )
                      ?.trim();
                    if (next === undefined || next === (r.season ?? '')) return;
                    if (next && !SEASON.test(next)) window.alert('Format attendu : 2026-2027');
                    else
                      void run(
                        () => updateResource(r.id, { season: next || null }),
                        'Saison mise à jour.',
                      );
                  }}
                >
                  Saison
                </button>
                {r.type !== 'pdf' && (
                  <button
                    type="button"
                    className={linkButtonClass}
                    onClick={() => {
                      const next = window
                        .prompt('Adresse du lien (https://…) :', r.external_url ?? '')
                        ?.trim();
                      if (next && next !== r.external_url)
                        void run(
                          () => updateResource(r.id, { external_url: next }),
                          'Lien mis à jour.',
                        );
                    }}
                  >
                    Modifier le lien
                  </button>
                )}
                {r.type === 'pdf' && (
                  <FilePickButton
                    label={r.is_available ? 'Remplacer le PDF' : 'Ajouter le PDF'}
                    accept={PDF_ACCEPT}
                    onPick={(file) => {
                      void run(() => replaceResourceFile(r.id, file), 'PDF enregistré.');
                    }}
                  />
                )}
                <button
                  type="button"
                  className={dangerButtonClass}
                  onClick={() => {
                    if (window.confirm(`Supprimer définitivement « ${r.title} » ?`))
                      void run(() => deleteResource(r.id), 'Document supprimé.');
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
