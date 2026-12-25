import type { MetadataRoute } from 'next';
import { PRIVACY } from '@/lib/content';
import { GUIDES, GUIDE_ORDER } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    ...GUIDE_ORDER.map((slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: new Date(GUIDES[slug].updated),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date(PRIVACY.effective),
      changeFrequency: 'yearly',
      priority: 0.2,
    },
  ];
}
