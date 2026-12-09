import { apiRequest } from '@/services/api';

/** Une question fréquente (page « Nous rejoindre »), telle que renvoyée par GET /api/faq. */
export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export async function getFaq(): Promise<FaqItem[]> {
  return apiRequest<FaqItem[]>('/faq');
}
