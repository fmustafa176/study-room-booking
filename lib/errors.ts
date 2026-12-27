/** Finds the human-readable message in an API error body. */
export function errorMessage(body: unknown, fallback = "Something went wrong. Please try again."): string {
  if (typeof body !== "object" || body === null) return fallback;
  const { error, message } = body as { error?: unknown; message?: unknown };
  if (typeof message === "string") return message;
  if (typeof error === "string") return error;
  return error ? errorMessage(error, fallback) : fallback;
}
