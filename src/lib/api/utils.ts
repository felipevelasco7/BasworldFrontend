const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

export function apiUrl(path: string): string {
  return `${BASE_URL}${path}`;
}

export async function handleResponse<T>(res: Response, fallback: string): Promise<T> {
  if (res.ok) {
    if (res.status === 204 || res.headers.get("content-length") === "0") {
      return undefined as T;
    }
    return res.json() as Promise<T>;
  }
  const text = await res.text().catch(() => "");
  let message = fallback;
  if (text) {
    try {
      const parsed = JSON.parse(text) as { message?: string; error?: string };
      message = parsed.message ?? parsed.error ?? fallback;
    } catch {
      message = text || fallback;
    }
  }
  throw new Error(message);
}
