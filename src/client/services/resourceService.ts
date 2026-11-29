import type { Resource, ResourceCategory, ResourceType } from '@/types/resources';
import { RESOURCES } from '@/data/resources';
import { apiRequest, API_BASE_URL } from '@/services/api';

/**
 * Contrat du service de ressources publiques.
 * L'implémentation HTTP (API FastAPI) est utilisée par défaut ;
 * l'implémentation locale reste disponible en repli explicite.
 */
export interface ResourceService {
  getResources(): Promise<Resource[]>;
}

/** Forme renvoyée par GET /api/resources (schéma PublicResourceOut du backend) */
interface PublicResourceDto {
  id: number;
  title: string;
  description: string | null;
  category: ResourceCategory;
  type: ResourceType;
  creator: string | null;
  resource_date: string | null;
  file_size: string | null;
  file_path: string | null;
  has_file: boolean;
  external_url: string | null;
}

function mapResourceDto(dto: PublicResourceDto): Resource {
  return {
    id: String(dto.id),
    title: dto.title,
    description: dto.description ?? undefined,
    category: dto.category,
    type: dto.type,
    date: dto.resource_date ?? undefined,
    fileSize: dto.file_size ?? undefined,
    fileUrl: dto.has_file ? `${API_BASE_URL}/resources/${String(dto.id)}/file` : undefined,
    externalUrl: dto.external_url ?? undefined,
    availability: dto.has_file || dto.external_url ? 'available' : 'pending',
    source: 'API',
    creator: dto.creator ?? undefined,
  };
}

/** Implémentation HTTP : consomme GET /api/resources via le client centralisé. */
export const apiResourceService: ResourceService = {
  async getResources() {
    const items = await apiRequest<PublicResourceDto[]>('/resources');
    return items.map(mapResourceDto);
  },
};

/** Implémentation locale : lit les données statiques vérifiées. */
export const localResourceService: ResourceService = {
  getResources() {
    return Promise.resolve(RESOURCES);
  },
};

/**
 * Service utilisé par l'application : l'API est la source par défaut.
 * Le repli local (données vérifiées) n'est utilisé que si l'API est explicitement désactivée.
 */
export const resourceService: ResourceService =
  import.meta.env.VITE_USE_LOCAL_DATA === 'true' ? localResourceService : apiResourceService;
