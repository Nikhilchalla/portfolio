import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createServerFn } from "@tanstack/react-start";

const VIEWS_KEY = "portfolio:pageviews";

function envValue(name: string) {
  const fromProcess = process.env[name];
  if (fromProcess) return fromProcess;
  try {
    const text = readFileSync(join(process.cwd(), ".env"), "utf8");
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      if (trimmed.slice(0, eq).trim() !== name) continue;
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      return value;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export const getPageViews = createServerFn({ method: "GET" }).handler(async () => {
  const url = envValue("UPSTASH_REDIS_REST_URL");
  const token = envValue("UPSTASH_REDIS_REST_TOKEN");
  if (!url || !token) return { views: null as number | null };

  // Read locally so refreshes do not add to the live count. Production visits increment, same as the old site.
  const command = import.meta.env.PROD ? "incr" : "get";
  const endpoint = `${url.replace(/\/$/, "")}/${command}/${encodeURIComponent(VIEWS_KEY)}`;

  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return { views: null as number | null };
    const body = (await response.json()) as { result?: unknown };
    const value = Number(body.result);
    return { views: Number.isFinite(value) ? value : null };
  } catch {
    return { views: null as number | null };
  }
});