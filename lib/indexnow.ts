import { INDEXNOW_KEY, SITE_URL } from "@/lib/site";

const ENDPOINT = "https://api.indexnow.org/indexnow";

/**
 * Tells IndexNow search engines (Bing, Yandex and others) that these pages
 * changed, so they recrawl them soon. Runs in the background: a failed ping
 * is logged and never blocks or breaks saving a post.
 *
 * Only runs on the live site, so local testing doesn't ping real search engines.
 */
export function pingIndexNow(paths: string[]): void {
  if (process.env.NODE_ENV !== "production" || paths.length === 0) return;
  const { host } = new URL(SITE_URL);
  if (host === "localhost" || host.startsWith("127.")) return;

  const body = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: paths.map((p) => `${SITE_URL}${p}`),
  };

  void fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  })
    .then((res) => {
      // 200 and 202 both mean accepted.
      if (!res.ok) console.error(`IndexNow ping failed: ${res.status} ${res.statusText}`);
    })
    .catch((error: unknown) => {
      console.error("IndexNow ping error:", error);
    });
}
