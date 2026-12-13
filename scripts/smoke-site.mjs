/**
 * HTTP verification of a running ApexVoid Occult site: the route contract, status
 * codes, headers, caching and every asset the pages reference. Runs against the
 * production image in CI and against production after a release.
 *
 *   node scripts/smoke-site.mjs <base-url> [--revision <sha>] [--wait <seconds>]
 *   node scripts/smoke-site.mjs <base-url> --healthy-at <sha> [--allow-legacy]
 *
 * --healthy-at answers "is the site already serving this revision?" for rollback.
 * --allow-legacy also accepts the pre-SvelteKit site, which publishes no revision,
 * so pass it only when the revision in question is that old.
 */
const [base, ...rest] = process.argv.slice(2);
if (!base) throw new Error("usage: smoke-site.mjs <base-url> [--revision <sha>] [--wait <s>]");
const option = (name) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : undefined);
const origin = new URL(base).origin;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
  return ok;
};

/** Sequential and paced: the ingress allows 15 requests per second per client. */
async function get(path, init = {}) {
  for (let attempt = 1; ; attempt++) {
    await sleep(90);
    try {
      const response = await fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(20_000), ...init });
      if (response.status === 429 && attempt < 5) {
        await sleep(2_000 * attempt);
        continue;
      }
      const type = response.headers.get("content-type") ?? "";
      return {
        status: response.status,
        type,
        headers: response.headers,
        body: /text|json|javascript|svg/.test(type) ? await response.text() : (await response.arrayBuffer(), ""),
      };
    } catch (error) {
      if (attempt >= 4) return { status: 0, type: "", headers: new Headers(), body: String(error) };
      await sleep(2_000 * attempt);
    }
  }
}

const json = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
const deployed = async () => json((await get("/version.json")).body);
const backendHealthy = async () => json((await get("/health")).body)?.ok === true;

const healthyAt = option("--healthy-at");
if (healthyAt) {
  const version = await deployed();
  let ok = version?.revision === healthyAt && (await get("/healthz")).status === 200;
  if (!version && rest.includes("--allow-legacy")) ok = (await get("/")).body.includes('src="/assets/index-');
  ok &&= await backendHealthy();
  console.log(ok ? `healthy at ${healthyAt}` : `not healthy at ${healthyAt} (serving ${version?.revision ?? "unknown"})`);
  process.exit(ok ? 0 : 1);
}

const revision = option("--revision");
const waitSeconds = Number(option("--wait") ?? 0);
for (const deadline = Date.now() + waitSeconds * 1000; revision && Date.now() < deadline; await sleep(5_000)) {
  if ((await deployed())?.revision === revision) break;
}

const SVELTE = ["/", "/tu-vi", "/bat-tu", "/kinh-dich", "/kinh-dich/luc-hao-co-ban", "/kinh-dich/luc-hao-nang-cao", "/kinh-dich/luc-hao-dai-thanh"];
const LEGACY = ["/legacy/bat-tu", "/legacy/tu-vi", "/tu-vi?x=1"];
const REDIRECTS = [
  ["/tu-vi/", 308, "/tu-vi"],
  ["/bat-tu/", 308, "/bat-tu"],
  ["/legacy/tu-vi/", 308, "/legacy/tu-vi"],
  ["/kinh-dich/luc-hao-co-ban/", 308, "/kinh-dich/luc-hao-co-ban"],
  ["/legacy/kinh-dich/luc-hao-co-ban?ref=1", 301, "/kinh-dich/luc-hao-co-ban?ref=1"],
  ["/pages/purple-star/tu-vi-dau-so.html", 301, "/tu-vi"],
  ["/pages/i-ching/luc-hao-co-ban.html", 301, "/kinh-dich/luc-hao-co-ban"],
  ["/pages/i-ching/luc-hao-nang-cao.html?ref=1", 301, "/kinh-dich/luc-hao-nang-cao?ref=1"],
  ["/index.html", 301, "/"],
  ["/tu-vi.html", 301, "/tu-vi"],
  ["/legacy/", 301, "/"],
  ["/bazi", 308, "/bat-tu"],
  ["/bazi?ref=1", 308, "/bat-tu?ref=1"],
  ["/legacy/bazi", 308, "/legacy/bat-tu"],
];
const NOT_FOUND = ["/khong-co-trang-nay", "/kinh-dich/khong-co", "/legacy/khong-co", "/design-system", "/404", "/404.html", "/200.html", "/.env", "/.git/config", "/_app/immutable/missing.js", "/legacy/assets/missing.js"];

const references = new Set();
for (const path of [...SVELTE, ...LEGACY.filter((p) => !p.includes("?"))]) {
  const page = await get(path);
  const legacy = LEGACY.includes(path);
  check(page.status === 200 && page.type.startsWith("text/html"), `${path}: expected 200 HTML, got ${page.status} ${page.type}`);
  check(page.body.includes(legacy ? "/legacy/assets/" : "_app/immutable/"), `${path}: not served by the ${legacy ? "legacy React" : "SvelteKit"} application`);
  check(!page.body.includes(legacy ? "_app/immutable/" : "/legacy/assets/"), `${path}: mixes both applications`);
  check(page.headers.get("cache-control") === "no-cache", `${path}: HTML cache-control is ${page.headers.get("cache-control")}`);
  check(page.headers.get("x-content-type-options")?.includes("nosniff"), `${path}: missing nosniff`);
  check(page.headers.get("x-frame-options")?.includes("SAMEORIGIN"), `${path}: missing X-Frame-Options`);
  check(page.headers.get("referrer-policy")?.includes("strict-origin"), `${path}: missing Referrer-Policy`);
  for (const [, url] of page.body.matchAll(/["']((?:\.{1,2}\/|\/)[^"'\s]*\.(?:js|css|ico|svg|png|otf|woff2?))["']/g)) {
    references.add(new URL(url, new URL(path, origin)).pathname);
  }
}
for (const path of LEGACY.filter((p) => p.includes("?"))) check((await get(path)).status === 200, `${path}: query string must not break the route`);

// Follow imports and stylesheet URLs so that no lazily loaded file is missing.
const MIME = { js: "javascript", css: "text/css", svg: "image/svg", png: "image/png", jpg: "image/jpeg", woff2: "font/woff2", woff: "font/woff", ico: "image/", otf: "font/" };
const queue = [...references];
for (let index = 0; index < queue.length; index++) {
  const path = queue[index];
  const asset = await get(path);
  const extension = path.split(".").pop();
  if (!check(asset.status === 200, `${path}: referenced asset returned ${asset.status}`)) continue;
  check(asset.type.includes(MIME[extension] ?? ""), `${path}: wrong MIME type ${asset.type}`);
  if (/^\/(_app\/immutable|legacy\/assets)\//.test(path)) check(asset.headers.get("cache-control")?.includes("immutable"), `${path}: hashed asset is not immutable`);
  const nested = [];
  if (extension === "js") {
    for (const [, url] of asset.body.matchAll(/["'`](\.{1,2}\/[\w./-]+\.(?:js|css))["'`]/g)) nested.push(new URL(url, new URL(path, origin)).pathname);
    if (path.startsWith("/legacy/")) {
      for (const [, url] of asset.body.matchAll(/["'`](assets\/[\w.-]+\.(?:js|css))["'`]/g)) nested.push(`/legacy/${url}`);
      for (const [, url] of asset.body.matchAll(/["'`](\/legacy\/assets\/[\w.-]+)["'`]/g)) nested.push(url);
    }
  }
  if (extension === "css") {
    for (const [, url] of asset.body.matchAll(/url\(["']?([^"')]+\.(?:woff2?|otf|png|jpg|svg))["']?\)/g)) nested.push(new URL(url, new URL(path, origin)).pathname);
  }
  for (const next of nested) if (!references.has(next)) queue.push((references.add(next), next));
}
check(references.size > 20, `only ${references.size} assets discovered; the crawler may be broken`);

for (const [path, status, location] of REDIRECTS) {
  const response = await get(path);
  const target = response.headers.get("location");
  const resolved = target ? new URL(target, new URL(path, origin)) : null;
  check(response.status === status && resolved && resolved.pathname + resolved.search === location, `${path}: expected ${status} → ${location}, got ${response.status} → ${target}`);
}
for (const path of NOT_FOUND) check((await get(path)).status === 404, `${path}: expected 404`);

const healthz = await get("/healthz");
check(healthz.status === 200 && healthz.body === "ok\n", `/healthz: ${healthz.status} ${healthz.body}`);
const health = await get("/health");
check(health.status === 200 && json(health.body)?.ok === true, `/health: backend unhealthy (${health.status})`);
const debug = await get("/api/debug/focus", { method: "POST" });
check(debug.status === 404 && !debug.body.includes("_app/"), `/api/debug/focus: expected a plain 404, got ${debug.status}`);
const unknownApi = await get("/api/khong-co");
check(unknownApi.status === 404 && unknownApi.type.includes("json"), `/api/khong-co: API errors must be JSON, got ${unknownApi.status} ${unknownApi.type}`);

const appearance = await get("/appearance.js");
check(appearance.status === 200 && appearance.type.includes("javascript") && appearance.headers.get("cache-control") === "no-cache", "/appearance.js: must be uncached JavaScript");
for (const path of ["/favicon.ico", "/favicon.svg", "/favicon-32x32.png", "/apple-touch-icon.png"]) check((await get(path)).status === 200, `${path}: missing`);

const version = await deployed();
check(version?.frontend && version?.revision, "/version.json: missing deployment identity");
if (revision) check(version?.revision === revision, `/version.json: serving ${version?.revision}, expected ${revision}`);

if (failures.length) {
  console.error(`FAILED ${failures.length} check(s) against ${origin}:\n - ${failures.join("\n - ")}`);
  process.exit(1);
}
console.log(`OK ${origin}: frontend ${version.frontend}, revision ${version.revision}, ${references.size} assets verified`);
