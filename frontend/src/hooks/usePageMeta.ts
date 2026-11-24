import { useEffect } from 'react';

interface PageMetaOptions {
  title: string;
  description?: string;
}

const BASE_TITLE = 'Les Ruches de Buc';

/**
 * Met à jour le titre et la meta description de la page.
 * À remplacer par react-helmet-async si les besoins SEO évoluent.
 */
export function usePageMeta({ title, description }: PageMetaOptions): void {
  useEffect(() => {
    document.title = title === BASE_TITLE ? title : `${title} – ${BASE_TITLE}`;

    if (description) {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (meta) {
        meta.content = description;
      }
    }

    return () => {
      document.title = BASE_TITLE;
    };
  }, [title, description]);
}
