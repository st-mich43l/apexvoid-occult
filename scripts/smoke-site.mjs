/**
 * Bounded, non-billable post-deployment check for the public application.
 *
 *   node scripts/smoke-site.mjs <base-url> --revision <sha> [--wait <seconds>]
 *   node scripts/smoke-site.mjs <base-url> --healthy-at <sha> [--allow-legacy]
 */
const [base, ...args] = process.argv.slice(2);
if (!base) throw new Error('usage: smoke-site.mjs <base-url> [--revision <sha>] [--healthy-at <sha>] [--wait <seconds>]');
const value = (name) => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
const expectedRevision = value('--revision') ?? value('--healthy-at');
const waitSeconds = Math.min(300, Math.max(0, Number(value('--wait') ?? 0)));
if (!Number.isFinite(waitSeconds)) throw new Error('--wait must be a finite number of seconds');
const allowLegacy = args.includes('--allow-legacy');
const origin = new URL(base).origin;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function get(path) {
  try {
    const response = await fetch(new URL(path, origin), {
      redirect: 'manual',
      signal: AbortSignal.timeout(5_000),
    });
    const body = await response.text();
    return { status: response.status, type: response.headers.get('content-type') ?? '', body };
  } catch (error) {
    return { status: 0, type: '', body: String(error) };
  }
}

async function check() {
  const [healthz, health, home, chart, versionResponse] = await Promise.all([
    get('/healthz'), get('/health'), get('/'), get('/tu-vi'), get('/version.json'),
  ]);
  const failures = [];
  if (healthz.status !== 200 || healthz.body.trim() !== 'ok') failures.push(`/healthz returned ${healthz.status}`);
  let backendHealthy = false;
  try { backendHealthy = health.status === 200 && JSON.parse(health.body)?.ok === true; } catch { /* report below */ }
  if (!backendHealthy) failures.push(`/health returned ${health.status}`);
  for (const [path, page] of [['/', home], ['/tu-vi', chart]]) {
    if (page.status !== 200 || !page.type.includes('text/html')) failures.push(`${path} returned ${page.status} ${page.type}`);
  }

  let version;
  try { if (versionResponse.status === 200) version = JSON.parse(versionResponse.body); } catch { /* report below */ }
  if (expectedRevision && version?.revision !== expectedRevision) {
    const legacyAssets = home.body.includes('src="/legacy/assets/') || home.body.includes('src="/assets/index-');
    const legacyOk = allowLegacy && !version && legacyAssets;
    if (!legacyOk) failures.push(`/version.json serves ${version?.revision ?? 'no revision'}, expected ${expectedRevision}`);
  }
  return { failures, revision: version?.revision ?? null };
}

const deadline = Date.now() + waitSeconds * 1000;
let last;
for (;;) {
  last = await check();
  if (last.failures.length === 0) {
    console.log(`OK ${origin}: frontend and backend healthy${last.revision ? ` at ${last.revision}` : ''}`);
    process.exit(0);
  }
  if (Date.now() >= deadline) break;
  console.log(`Waiting for deployment: ${last.failures.join('; ')}`);
  await pause(Math.min(5_000, Math.max(0, deadline - Date.now())));
}
console.error(`FAILED ${origin}: ${last.failures.join('; ')}`);
process.exit(1);
