import type { Country, CountryStatus } from "@/lib/types/country";
import { apiUrl, handleResponse } from "./utils";

export async function getCountries(): Promise<Country[]> {
  const res = await fetch(apiUrl("/countries"), { credentials: "include" });
  return handleResponse<Country[]>(res, "Failed to load countries");
}

export async function createCountry(payload: {
  name: string;
  code: string;
  currency: string;
  status: CountryStatus;
}): Promise<Country> {
  const res = await fetch(apiUrl("/countries"), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<Country>(res, "Failed to create country");
}

export async function updateCountry(
  id: string,
  payload: { name: string; code: string; currency: string; status: CountryStatus },
): Promise<Country> {
  const res = await fetch(apiUrl(`/countries/${id}`), {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<Country>(res, "Failed to update country");
}

export async function deleteCountry(id: string): Promise<void> {
  const res = await fetch(apiUrl(`/countries/${id}`), {
    method: "DELETE",
    credentials: "include",
  });
  await handleResponse<void>(res, "Failed to delete country");
}
