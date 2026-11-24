// ─── Navigation ───────────────────────────────────────────────────────────────

export interface NavLink {
  label: string;
  path: string;
  /** Afficher dans le footer uniquement */
  footerOnly?: boolean;
  /** Icône Lucide React (nom de l'icône) */
  icon?: string;
}

// ─── Métadonnées de page ──────────────────────────────────────────────────────

export interface PageMeta {
  title: string;
  description: string;
}

// ─── Association ──────────────────────────────────────────────────────────────

export interface AssociationInfo {
  name: string;
  shortName: string;
  legalForm: string;
  napiNumber: string;
  affiliations: string[];
  address: {
    street: string;
    city: string;
    postalCode: string;
    department: string;
    country: string;
  };
  email: string;
  foundedYear: number;
}

export interface Apiarysite {
  name: string;
  description: string;
}
