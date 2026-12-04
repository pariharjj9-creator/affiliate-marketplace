import { revalidatePath, revalidateTag } from 'next/cache';

export const CATALOG_TAG = 'catalog';
export const HOME_CMS_TAG = 'home-cms';

/**
 * Invalidate cached catalog/CMS data after admin mutations.
 * Safe to call from Route Handlers (revalidateTag with 'max' profile).
 */
export function revalidateCatalog() {
  revalidateTag(CATALOG_TAG, 'max');
  revalidateTag(HOME_CMS_TAG, 'max');
  revalidatePath('/');
  revalidatePath('/sitemap.xml');
}
