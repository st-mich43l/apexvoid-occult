/**
 * The single navigation registry. Every shell surface renders from this list, and
 * `owner` records which implementation actually serves a destination today.
 */
export type RouteOwner = 'svelte' | 'legacy';
export type NavId = 'home' | 'tu-vi' | 'bat-tu' | 'kinh-dich';

export interface NavItem {
  id: NavId;
  label: string;
  href: string;
  owner: RouteOwner;
  /** Path prefixes that mark this item as current, besides `href` itself. */
  alsoActiveOn: readonly string[];
}

export const PRIMARY_NAV: readonly NavItem[] = [
  { id: 'home', label: 'Trang chủ', href: '/', owner: 'svelte', alsoActiveOn: [] },
  { id: 'tu-vi', label: 'Tử Vi', href: '/tu-vi', owner: 'svelte', alsoActiveOn: ['/legacy/tu-vi'] },
  { id: 'bat-tu', label: 'Bát Tự', href: '/bat-tu', owner: 'svelte', alsoActiveOn: ['/bazi', '/legacy/bat-tu'] },
  { id: 'kinh-dich', label: 'Kinh Dịch', href: '/kinh-dich', owner: 'svelte', alsoActiveOn: [] }
];

/** The complete Tử Vi application that is still React until its modules migrate. */
export const FULL_TU_VI = {
  href: '/legacy/tu-vi',
  label: 'Mở bản phân tích đầy đủ',
  modules: 'Chi tiết phân tích còn đang chuyển đổi và luận giải AI'
} as const;


export function isActive(item: NavItem, pathname: string): boolean {
  if (item.href === '/') return pathname === '/';
  return [item.href, ...item.alsoActiveOn].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/**
 * Legacy destinations are separate documents served by Nginx. `rel="external"` keeps
 * the client router and the prerender crawler away from them.
 */
export const EXTERNAL_LINK = { rel: 'external', 'data-sveltekit-reload': true } as const;

export function linkAttributes(owner: RouteOwner): Partial<typeof EXTERNAL_LINK> {
  return owner === 'legacy' ? EXTERNAL_LINK : {};
}
