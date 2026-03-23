/** Next.js App Router `searchParams` shape (single route segment). */
export type AppSearchParams = Record<string, string | string[] | undefined>;

export function firstSearchParam(params: AppSearchParams, key: string): string | undefined {
  const raw = params[key];
  return Array.isArray(raw) ? raw[0] : raw;
}

export function hasAnySearchParam(params: AppSearchParams, keys: readonly string[]): boolean {
  return keys.some((key) => {
    const v = firstSearchParam(params, key);
    return v != null && v !== '';
  });
}
