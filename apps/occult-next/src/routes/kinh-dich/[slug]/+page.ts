import { error } from '@sveltejs/kit';
import { articles, loadArticle } from '../../../lib/features/iching/registry';
import type { EntryGenerator, PageLoad } from './$types';
export const entries: EntryGenerator = () => articles.map(({ slug }) => ({ slug }));
export const load: PageLoad = async ({ params }) => {
  const index = articles.findIndex(item => item.slug === params.slug);
  if (index < 0) error(404, 'Không tìm thấy bài đọc');
  return { article: await loadArticle(articles[index]!.id), previous: articles[index - 1] ?? null, next: articles[index + 1] ?? null };
};
