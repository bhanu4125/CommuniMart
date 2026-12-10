export interface StorefrontMetaOptions {
  title: string;
  description: string;
  url?: string;
  imageUrl?: string;
  type?: 'website' | 'product' | 'profile';
}

function upsertMetaTag(attrName: 'name' | 'property', key: string, content: string): void {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function applyStorefrontMeta({
  title,
  description,
  url,
  imageUrl,
  type = 'website'
}: StorefrontMetaOptions): void {
  const fullTitle = `${title} · CommuniMart`;
  document.title = fullTitle;

  upsertMetaTag('name', 'description', description);
  upsertMetaTag('property', 'og:title', fullTitle);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:type', type);

  if (url) {
    upsertMetaTag('property', 'og:url', url);
  }
  if (imageUrl) {
    upsertMetaTag('property', 'og:image', imageUrl);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  }
}
