export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** fetch + JSON with a timeout, so a slow API never blocks the app forever. */
export async function fetchJson<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 15_000,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    if (!response.ok) {
      throw new HttpError(response.status, `${response.status} ${response.statusText} (${url})`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export function isNetworkError(error: unknown): boolean {
  return !(error instanceof HttpError);
}
