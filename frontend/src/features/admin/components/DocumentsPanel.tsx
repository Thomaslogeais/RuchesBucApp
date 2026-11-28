import { useState, type FormEvent } from 'react';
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
  const [formKey, setFormKey] = useState(0);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || sending) return;
    const form = new FormData();
    form.append('title', title.trim());
    form.append('category', category);
    form.append('type', 'pdf');
    form.append('visibility', visibility);
    if (description.trim()) form.append('description', description.trim());
    form.append('file', file);
    setSending(true);
    const ok = await run(() => uploadResource(form), `Document « ${title.trim()} » ajouté.`);
    setSending(false);
    if (ok) {
      setTitle('');
      setDescription('');
      setFile(null);
      setFormKey((key) => key + 1);
    }
  };

  return (
    <div className="space-y-6">
      <Panel
        title="Ajouter un document PDF"
        description="« Adhérents » : visible uniquement dans l’espace adhérents. « Public » : téléchargeable par tous."
      >
        <form key={formKey} onSubmit={(event) => { void handleSubmit(event); }} className="grid gap-4 sm:grid-cols-2">
          <Field label="Titre du document">
            <input required maxLength={200} value={title} onChange={(e) => { setTitle(e.target.value); }} className={inputClass} />
          </Field>
          <Field label="Fichier PDF" hint="PDF uniquement, 10 Mo maximum.">
            <input
              required
              type="file"
              accept={PDF_ACCEPT}
              onChange={(e) => { setFile(e.target.files?.[0] ?? null); }}
              className="text-sm text-ink-muted file:mr-3 file:rounded-pill file:border-0 file:bg-honey-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-honey-800"
            />
          </Field>
          <Field label="Rubrique">
            <select value={category} onChange={(e) => { setCategory(e.target.value as ResourceCategory); }} className={inputClass}>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="Qui peut le voir ?">
            <select value={visibility} onChange={(e) => { setVisibility(e.target.value as Visibility); }} className={inputClass}>
              {Object.entries(VISIBILITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description (facultatif)">
              <textarea rows={2} maxLength={2000} value={description} onChange={(e) => { setDescription(e.target.value); }} className={inputClass} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={sending || !file || !title.trim()} className={primaryButtonClass}>
              {sending ? 'Envoi en cours…' : 'Ajouter le document'}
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
                    {r.is_available ? <StatusBadge tone="ok">PDF présent</StatusBadge> : <StatusBadge tone="wait">Aucun fichier</StatusBadge>}
                    <span className="text-xs text-ink-soft">{CATEGORY_LABELS[r.category].split(' (')[0]}</span>
                  </div>
                </div>
                <select
                  aria-label={`Visibilité de ${r.title}`}
                  value={r.visibility}
                  onChange={(e) => { void run(() => updateResource(r.id, { visibility: e.target.value as Visibility }), 'Visibilité mise à jour.'); }}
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
                    const next = window.prompt('Nouveau titre du document :', r.title)?.trim();
                    if (next && next !== r.title) void run(() => updateResource(r.id, { title: next }), 'Titre modifié.');
                  }}
                >
                  Renommer
                </button>
                <FilePickButton
                  label={r.is_available ? 'Remplacer le PDF' : 'Ajouter le PDF'}
                  accept={PDF_ACCEPT}
                  onPick={(file) => { void run(() => replaceResourceFile(r.id, file), 'PDF enregistré.'); }}
                />
                <button
                  type="button"
                  className={dangerButtonClass}
                  onClick={() => {
                    if (window.confirm(`Supprimer définitivement « ${r.title} » ?`)) void run(() => deleteResource(r.id), 'Document supprimé.');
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
