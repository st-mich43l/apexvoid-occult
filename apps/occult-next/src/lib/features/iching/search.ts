import { articles, loadArticle, type ArticleMeta } from './registry';
export interface SearchResult { article: ArticleMeta; section: string; title: string; excerpt: string }
export function normalize(value: string): string { return value.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g,'d'); }
export async function search(query: string): Promise<SearchResult[]> {
  const needle = normalize(query.trim()); if (!needle) return [];
  const data = await Promise.all(articles.map(item => loadArticle(item.id)));
  return data.flatMap((article, index) => article.sections.filter(section => normalize(`${article.title} ${section.title} ${section.text}`).includes(needle)).map(section => {
    const normalizedText = normalize(section.text); const at = normalizedText.indexOf(needle);
    return { article: articles[index]!, section: section.id, title: section.title, excerpt: at < 0 ? section.text.slice(0, 160) : section.text.slice(Math.max(0, at - 55), at + needle.length + 105) };
  })).slice(0, 30);
}
