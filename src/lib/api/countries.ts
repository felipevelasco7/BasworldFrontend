import type { Country } from "@/lib/types/country";

function getCountryApiErrorMessage(error: unknown, fallback: string) {
  if (error instanceof TypeError) {
    return "We couldn't reach the server. Please check your connection and try again.";
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

async function getResponseErrorMessage(response: Response, fallback: string) {
  const text = await response.text();

  if (!text) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(text) as {
      message?: string;
      error?: string;
      path?: string;
    };

    if (parsed.message) {
      return parsed.message;
    }

    if (parsed.error) {
      return parsed.error;
    }
  } catch {
    return text;
  }

  return fallback;
}

async function fetchWithCountryFallback(urls: string[], init?: RequestInit) {
  let lastResponse: Response | null = null;

  for (const url of urls) {
    const response = await fetch(url, init);
    if (response.ok) {
      return response;
    }

    lastResponse = response;
    if (response.status !== 404) {
      break;
    }
  }

  return lastResponse;
}

/**
 * Get all countries
 * Matches backend GET /countries
 */
export async function getCountries(): Promise<Country[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const COUNTRIES_API_URLS = [`${apiUrl}/countries`, `${apiUrl}/country`];
  try {
    const response = await fetchWithCountryFallback(COUNTRIES_API_URLS, {
      credentials: "include",
    });

    if (!response?.ok) {
      throw new Error(
        response
          ? await getResponseErrorMessage(response, "We couldn't load the country list right now.")
          : "We couldn't load the country list right now.",
      );
    }

    return response.json();
  } catch (error) {
    throw new Error(
      getCountryApiErrorMessage(error, "We couldn't load the country list right now."),
    );
  }
}

/**
 * Create a new country
 * Matches backend POST /countries
 */
export async function createCountry(payload: {
  name: string;
  code: string;
  currency: string;
}): Promise<Country> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CREATE_COUNTRY_URLS = [`${apiUrl}/countries/create`, `${apiUrl}/country/create`];
  try {
    const response = await fetchWithCountryFallback(CREATE_COUNTRY_URLS, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response?.ok) {
      throw new Error(
        response
          ? await getResponseErrorMessage(response, "We couldn't add this country right now.")
          : "We couldn't add this country right now.",
      );
    }

    return response.json();
  } catch (error) {
    throw new Error(getCountryApiErrorMessage(error, "We couldn't add this country right now."));
  }
}

/**
 * Update a country
 * Matches backend PUT /countries/{id}
 */
export async function updateCountry(
  id: string,
  payload: {
    name: string;
    code: string;
    currency: string;
  },
): Promise<Country> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const COUNTRIES_API_URLS = [`${apiUrl}/countries/${id}`, `${apiUrl}/country/${id}`];
  try {
    const response = await fetchWithCountryFallback(COUNTRIES_API_URLS, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response?.ok) {
      throw new Error(
        response
          ? await getResponseErrorMessage(response, "We couldn't update this country right now.")
          : "We couldn't update this country right now.",
      );
    }

    return response.json();
  } catch (error) {
    throw new Error(
      getCountryApiErrorMessage(error, "We couldn't update this country right now."),
    );
  }
}

/**
 * Delete a country
 * Matches backend DELETE /countries/{id}
 */
export async function deleteCountry(id: string): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const COUNTRIES_API_URLS = [`${apiUrl}/countries`, `${apiUrl}/country`];
  try {
    const response = await fetchWithCountryFallback(
      COUNTRIES_API_URLS.map((url) => `${url}/${id}`),
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    if (!response?.ok) {
      throw new Error(
        response
          ? await getResponseErrorMessage(response, "We couldn't delete this country right now.")
          : "We couldn't delete this country right now.",
      );
    }
  } catch (error) {
    throw new Error(getCountryApiErrorMessage(error, "We couldn't delete this country right now."));
  }
}
