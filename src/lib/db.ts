// src/lib/db.ts
import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface D1Result<T = unknown> {
  results: T[];
  success: boolean;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(colName?: string): Promise<T | null>;
  run(): Promise<D1Result>;
  all<T = unknown>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface CloudflareEnv {
  DB?: D1Database;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  NEXT_PUBLIC_APP_URL?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CLOUDFLARE_D1_DATABASE_ID?: string;
  CLOUDFLARE_API_TOKEN?: string;
}

/**
 * HTTP client for Cloudflare D1 REST API.
 * Allows running Next.js on Vercel while storing all data in Cloudflare D1.
 */
function createHttpD1Client(
  accountId: string,
  databaseId: string,
  apiToken: string
): D1Database {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;

  async function execute<T>(sql: string, params: unknown[]): Promise<D1Result<T>> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ sql, params }),
      cache: "no-store",
    });

    const json = (await res.json()) as {
      success: boolean;
      errors?: Array<{ message: string }>;
      result?: Array<{ results?: T[]; success?: boolean }>;
    };

    if (!res.ok || !json.success) {
      const msg =
        json.errors?.[0]?.message || `Cloudflare D1 HTTP error (${res.status})`;
      throw new Error(msg);
    }

    const firstResult = json.result?.[0];
    return {
      results: firstResult?.results ?? [],
      success: firstResult?.success ?? true,
    };
  }

  return {
    prepare(query: string): D1PreparedStatement {
      let boundParams: unknown[] = [];
      const stmt: D1PreparedStatement = {
        bind(...values: unknown[]) {
          boundParams = values;
          return stmt;
        },
        async first<T = unknown>(colName?: string): Promise<T | null> {
          const { results } = await execute<Record<string, unknown>>(
            query,
            boundParams
          );
          const row = results[0];
          if (!row) return null;
          if (colName) return (row[colName] as T) ?? null;
          return row as unknown as T;
        },
        async run(): Promise<D1Result> {
          return execute(query, boundParams);
        },
        async all<T = unknown>(): Promise<D1Result<T>> {
          return execute<T>(query, boundParams);
        },
      };
      return stmt;
    },
  };
}

export async function getDB(): Promise<D1Database> {
  // 1. Prefer Cloudflare D1 REST API if configured (used on Vercel)
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (accountId && databaseId && apiToken) {
    return createHttpD1Client(accountId, databaseId, apiToken);
  }

  // 2. Otherwise use native Cloudflare Workers / Local Wrangler D1 binding
  try {
    const { env } = await getCloudflareContext({ async: true });
    const cfEnv = env as unknown as CloudflareEnv;
    if (cfEnv?.DB) {
      return cfEnv.DB;
    }
  } catch {
    // Not in Cloudflare Workers context
  }

  throw new Error(
    "Cloudflare D1 is not configured. Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID, and CLOUDFLARE_API_TOKEN (for Vercel) or configure the D1 binding in wrangler.jsonc."
  );
}

export async function getEnvVar(
  key: keyof CloudflareEnv
): Promise<string | undefined> {
  if (process.env[key]) {
    return process.env[key];
  }
  try {
    const { env } = await getCloudflareContext({ async: true });
    const cfEnv = env as unknown as Record<string, string | undefined>;
    if (cfEnv && typeof cfEnv[key] === "string" && cfEnv[key]) {
      return cfEnv[key];
    }
  } catch {
    // Fallback outside Cloudflare context
  }
  return undefined;
}
