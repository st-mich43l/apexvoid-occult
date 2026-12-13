import entries from './content/registry.json';
export interface SectionMeta { id: string; title: string }
export interface ArticleMeta { id: string; slug: string; title: string; tier: string; short: string; han: string; description: string; minutes: number; sections: SectionMeta[] }
export interface Article extends ArticleMeta { subtitle: string; footer: string; originalHeading: string; originalTier: string; sections: Array<SectionMeta & { text: string; html: string }> }
export const articles: ArticleMeta[] = entries;
const loaders: Record<string, () => Promise<{ default: Article }>> = {
  basic: () => import('./content/basic.json'),
  advanced: () => import('./content/advanced.json'),
  mastery: () => import('./content/mastery.json')
};
export async function loadArticle(id: string): Promise<Article> { const load = loaders[id]; if (!load) throw new Error('Unknown article'); return (await load()).default; }
export function articleHref(slug: string): string { return `/kinh-dich/${slug}`; }
