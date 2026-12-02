const redirectStatuses = [301, 302, 303, 307, 308] as const;
const removedStatuses = [404, 410] as const;

type DashboardRule =
  | { status: (typeof redirectStatuses)[number]; destination: URL }
  | { status: (typeof removedStatuses)[number] };

const parsingOrigin = "https://redirect-rules.invalid";
const refreshInterval = 60_000;
const retryInterval = 15_000;
const maximumCacheAge = 10 * 60_000;

let snapshot: { rules: Map<string, DashboardRule>; etag: string | null; loadedAt: number } | undefined;
let refreshAfter = 0;
let inFlight: Promise<void> | undefined;

function localUrl(value: unknown): URL {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") ||
      /[\\\p{Cc}]/u.test(value)) {
    throw new Error("Rule URLs must be site-relative paths");
  }

  const url = new URL(value, parsingOrigin);
  if (url.origin !== parsingOrigin || url.pathname.startsWith("//")) {
    throw new Error("Rule URLs must stay on the site");
  }
  return url;
}

function pathnameKey(url: URL) {
  return url.pathname.replace(/%[0-9a-f]{2}/gi, (escape) => escape.toUpperCase());
}

function ruleKey(url: URL) {
  const query = new URLSearchParams(url.search);
  query.sort();
  return query.size ? `${pathnameKey(url)}?${query}` : pathnameKey(url);
}

function matchRule(rules: Map<string, DashboardRule>, url: URL) {
  return rules.get(ruleKey(url)) ?? rules.get(pathnameKey(url));
}

function includesStatus<T extends number>(codes: readonly T[], status: unknown): status is T {
  return typeof status === "number" && (codes as readonly number[]).includes(status);
}

function parseDashboardExport(body: string) {
  const json = /^\s*const RedirectRules\s*=\s*([\s\S]+?)\s*;?\s*export default RedirectRules;?\s*$/.exec(body)?.[1];
  if (!json) throw new Error("Unrecognized Dashboard export");

  // Laravel exports an empty map as [] when every rule has been disabled.
  const records: unknown = JSON.parse(json);
  const rules = new Map<string, DashboardRule>();
  if (Array.isArray(records) && records.length === 0) return rules;
  if (!records || typeof records !== "object" || Array.isArray(records)) {
    throw new Error("Expected a map of Dashboard rules");
  }

  const entries = records as Record<string, { redirect?: { statusCode?: unknown; to?: unknown } } | null>;
  for (const [source, record] of Object.entries(entries)) {
    const url = localUrl(source);
    const key = ruleKey(url);
    if (source.includes("#") || rules.has(key)) {
      throw new Error("Dashboard export contains a duplicate or invalid source");
    }

    const status = record?.redirect?.statusCode;
    if (includesStatus(removedStatuses, status)) {
      rules.set(key, { status });
    } else if (includesStatus(redirectStatuses, status)) {
      rules.set(key, { status, destination: localUrl(record?.redirect?.to) });
    } else {
      throw new Error("Dashboard export contains an unsupported status");
    }
  }

  const checked = new Set<DashboardRule>();
  for (const rule of rules.values()) {
    const chain = new Set<DashboardRule>();
    let current: DashboardRule | undefined = rule;
    while (current && "destination" in current && !checked.has(current)) {
      if (chain.has(current)) throw new Error("Dashboard export contains a redirect loop");
      chain.add(current);
      current = matchRule(rules, current.destination);
    }
    for (const checkedRule of chain) checked.add(checkedRule);
  }

  return rules;
}

async function refreshRules(repository: string) {
  try {
    if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
      throw new Error("DASHBOARD_REDIRECTS_REPOSITORY must be owner/repo");
    }
    const path = (process.env.DASHBOARD_REDIRECTS_PATH || "redirect-rules.js")
      .split("/")
      .map(encodeURIComponent)
      .join("/");
    const endpoint = new URL(`https://api.github.com/repos/${repository}/contents/${path}`);
    const ref = process.env.DASHBOARD_REDIRECTS_REF;
    if (ref) endpoint.searchParams.set("ref", ref);

    const headers = new Headers({ Accept: "application/vnd.github.raw+json" });
    const token = process.env.DASHBOARD_REDIRECTS_TOKEN?.trim();
    if (token && /[\r\n]/.test(token)) throw new Error("Invalid Dashboard redirects token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (snapshot?.etag) headers.set("If-None-Match", snapshot.etag);

    const response = await fetch(endpoint, {
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(1500),
    });
    if (response.status === 304 && snapshot) {
      snapshot.loadedAt = Date.now();
    } else {
      if (!response.ok) throw new Error(`GitHub file returned HTTP ${response.status}`);
      const rules = parseDashboardExport(await response.text());
      snapshot = { rules, etag: response.headers.get("etag"), loadedAt: Date.now() };
    }
    refreshAfter = Date.now() + refreshInterval;
  } catch (error) {
    refreshAfter = Date.now() + retryInterval;
    console.warn("[dashboard redirects]", error instanceof Error && error.name !== "SyntaxError"
      ? error.message
      : "Invalid Dashboard export");
  }
}

export async function getDashboardRule(url: URL, waitUntil?: (promise: Promise<void>) => void) {
  const repository = process.env.DASHBOARD_REDIRECTS_REPOSITORY?.trim();
  if (!repository) return undefined;

  if (Date.now() >= refreshAfter) {
    inFlight ??= refreshRules(repository).finally(() => {
      inFlight = undefined;
    });
    if (snapshot && Date.now() - snapshot.loadedAt < maximumCacheAge && waitUntil) {
      waitUntil(inFlight);
    } else {
      await inFlight;
    }
  }

  if (snapshot && Date.now() - snapshot.loadedAt < maximumCacheAge) {
    return matchRule(snapshot.rules, url);
  }
}
