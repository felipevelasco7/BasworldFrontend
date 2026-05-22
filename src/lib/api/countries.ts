import type { Country } from "@/lib/types/country";
import { apiUrl, handleResponse } from "./utils";

// The backend may respond to either /countries or /country — try both.
async function fetchWithFallback(paths: string[], init?: RequestInit): Promise<Response> {
  let last: Response | null = null;
  for (const path of paths) {
    const res = await fetch(apiUrl(path), init);
    if (res.ok) return res;
    last = res;
    if (res.status !== 404) break;
  }
  return last!;
}

export async function getCountries(): Promise<Country[]> {
  const res = await fetchWithFallback(["/countries", "/country"], { credentials: "include" });
  return handleResponse<Country[]>(res, "Failed to load countries");
}

export async function createCountry(payload: {
  name: string;
  code: string;
  currency: string;
}): Promise<Country> {
  const res = await fetchWithFallback(["/countries/create", "/country/create"], {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<Country>(res, "Failed to create country");
}

export async function updateCountry(
  id: string,
  payload: { name: string; code: string; currency: string },
): Promise<Country> {
  const res = await fetchWithFallback([`/countries/${id}`, `/country/${id}`], {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<Country>(res, "Failed to update country");
}

export async function deleteCountry(id: string): Promise<void> {
  const res = await fetchWithFallback([`/countries/${id}`, `/country/${id}`], {
    method: "DELETE",
    credentials: "include",
  });
  await handleResponse<void>(res, "Failed to delete country");
}
