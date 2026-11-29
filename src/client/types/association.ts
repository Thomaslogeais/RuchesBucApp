// ─── Types de la page « L'association » ──────────────────────────────────────

export interface MissionItem {
  id: string;
  title: string;
  description: string;
  /** Provenance de l'information (page du site officiel) */
  source: string;
}

export interface OperatingItem {
  id: string;
  title: string;
  description: string;
  source: string;
}

export interface TimelineEntry {
  id: string;
  /** Date ISO (AAAA-MM ou AAAA-MM-JJ), ou année seule */
  date: string;
  label: string;
  description: string;
  source: string;
}

export interface BoardMember {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  /** Date de vérification de l'information (ISO) */
  verifiedOn: string;
}

export interface PartnerLogo {
  id: string;
  name: string;
  /** Chemin local vers le logo, uniquement si l'autorisation est obtenue */
  logoPath?: string;
  /** Lien officiel, uniquement si autorisé par le partenaire */
  url?: string;
}
