/** Error raised for any non-2xx response, carrying the HTTP status code. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Performs a GET request and parses the JSON body.
 * Relative URLs are sent to the same origin; in development Vite forwards them.
 */
export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!response.ok) {
    throw new ApiError(
      `Could not load data from ${url} (HTTP ${response.status}).`,
      response.status,
    );
  }

  return (await response.json()) as T;
}
