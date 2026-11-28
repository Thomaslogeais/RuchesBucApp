import { useEffect, useState } from 'react';
import type { SiteImageSlotInfo } from '@/types/siteImages';
import { SITE_IMAGE_SLOTS } from '@/data/site-images';
import { mediaUrl } from '@/services/api';
import { replaceSiteImage } from '@/services/adminService';
import { clearSiteImageCache, type SiteImageDto } from '@/services/siteImageService';
import {
  dangerButtonClass,
  Field,
  FilePickButton,
  IMAGE_ACCEPT,
  inputClass,
  MAX_UPLOAD_HINT,
  Panel,
  primaryButtonClass,
  StatusBadge,
  type RunAction,
} from './adminUi';

interface SiteImagesPanelProps {
  images: SiteImageDto[];
  run: RunAction;
}

export function SiteImagesPanel({ images, run }: SiteImagesPanelProps) {
  return (
    <Panel
      title="Images des pages"
      description={`Remplacez les illustrations des pages du site. La nouvelle image est visible immédiatement. Ces images ne peuvent pas être supprimées, seulement remplacées. ${MAX_UPLOAD_HINT}`}
    >
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SITE_IMAGE_SLOTS.map((info) => (
          <SlotCard key={info.slot} info={info} current={images.find((image) => image.slot === info.slot)} run={run} />
        ))}
      </ul>
    </Panel>
  );
}

function SlotCard({ info, current, run }: { info: SiteImageSlotInfo; current: SiteImageDto | undefined; run: RunAction }) {
  const [alt, setAlt] = useState(current?.alt ?? '');
  const [pending, setPending] = useState<File | null>(null);
  const [sending, setSending] = useState(false);

  const [pendingUrl, setPendingUrl] = useState<string | null>(null);

  // Aperçu local du fichier choisi, libéré quand il change ou quand la carte disparaît
  useEffect(() => {
    if (!pending) {
      setPendingUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(pending);
    setPendingUrl(url);
    return () => { URL.revokeObjectURL(url); };
  }, [pending]);

  const preview = pendingUrl ?? (current ? mediaUrl(current.src_path) : info.defaultSrc);

  const save = async () => {
    if (!pending) return;
    setSending(true);
    const ok = await run(async () => {
      await replaceSiteImage(info.slot, pending, alt.trim());
      clearSiteImageCache();
    }, `Image « ${info.label} » (${info.page}) mise à jour.`);
    setSending(false);
    if (ok) setPending(null);
  };

  return (
    <li className="overflow-hidden rounded-xl2 border border-ink/10">
      <img
        src={preview}
        alt=""
        className="aspect-[16/9] w-full bg-cream-200 object-cover"
      />
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium text-ink">{info.label}</p>
            <p className="text-xs text-ink-soft">Page : {info.page}</p>
          </div>
          {pending ? (
            <StatusBadge tone="wait">Aperçu, non enregistré</StatusBadge>
          ) : current ? (
            <StatusBadge tone="ok">Image personnalisée</StatusBadge>
          ) : (
            <StatusBadge tone="muted">Image par défaut</StatusBadge>
          )}
        </div>

        {pending ? (
          <div className="space-y-3">
            <Field label="Que montre l’image ?" hint="Lu par les personnes malvoyantes.">
              <input minLength={3} maxLength={280} value={alt} onChange={(e) => { setAlt(e.target.value); }} className={inputClass} />
            </Field>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={sending || alt.trim().length < 3}
                onClick={() => { void save(); }}
                className={primaryButtonClass}
              >
                {sending ? 'Envoi…' : 'Enregistrer'}
              </button>
              <button type="button" className={dangerButtonClass} onClick={() => { setPending(null); }}>
                Annuler
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <FilePickButton
              label="Changer l’image"
              accept={IMAGE_ACCEPT}
              className={primaryButtonClass}
              onPick={(file) => { setPending(file); }}
            />
          </div>
        )}
      </div>
    </li>
  );
}
