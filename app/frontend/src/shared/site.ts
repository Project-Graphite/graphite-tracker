import type { CatalogCategory } from '../modules/catalog/catalog';
import { useResource } from './useResource';

export interface SiteSettings {
  adultContentEnabled: boolean;
  defaultSources: Partial<Record<CatalogCategory, string>>;
}

export function useSiteSettings() {
  return useResource<SiteSettings>('/site');
}

export function useSignUpMode() {
  return useResource<{ mode: 'open' | 'invite' | 'closed' }>('/auth/sign-up').data?.mode;
}
