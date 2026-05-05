import type { Country } from "@/lib/types/country";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const COUNTRIES_API_URL = `${apiUrl}/countries`;
const CREATE_COUNTRY_URL = `${apiUrl}/countries/create`;

function getCountryApiErrorMessage(error: unknown, fallback: string) {
  if (error instanceof TypeError) {
    return "We couldn't reach the server. Please check your connection and try again.";
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

/**
 * Get all countries
 * Matches backend GET /countries
 */
export async function getCountries(): Promise<Country[]> {
  try {
    const response = await fetch(COUNTRIES_API_URL, {
      credentials: "include",
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "We couldn't load the country list right now.");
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
  try {
    const response = await fetch(CREATE_COUNTRY_URL, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "We couldn't add this country right now.");
    }

    return response.json();
  } catch (error) {
    throw new Error(getCountryApiErrorMessage(error, "We couldn't add this country right now."));
  }
}

/**
 * Delete a country
 * Matches backend DELETE /countries/{id}
 */
export async function deleteCountry(id: string): Promise<void> {
  try {
    const response = await fetch(`${COUNTRIES_API_URL}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "We couldn't delete this country right now.");
    }
  } catch (error) {
    throw new Error(getCountryApiErrorMessage(error, "We couldn't delete this country right now."));
  }
}
