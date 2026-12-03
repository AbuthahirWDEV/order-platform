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

/**
 * Performs a POST request with a JSON body and parses the JSON response.
 * Used for creating records, such as placing an order.
 */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new ApiError(
      `Could not save to ${url} (HTTP ${response.status}).`,
      response.status,
    );
  }

  return (await response.json()) as T;
}
