import type { Depot, CreateDepotInput, UpdateDepotInput } from "@/lib/types/depot";

function getDepotApiErrorMessage(error: unknown, fallback: string) {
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

function normalizeDepotStatus(status: unknown, active?: unknown): Depot["status"] {
  if (typeof active === "boolean") {
    return active ? "ACTIVE" : "INACTIVE";
  }

  return String(status).toUpperCase() === "INACTIVE" ? "INACTIVE" : "ACTIVE";
}

function normalizeDepot(
  depot: Depot & { address?: string; location?: string; active?: boolean },
): Depot {
  return {
    ...depot,
    location: depot.location ?? depot.address,
    status: normalizeDepotStatus(depot.status, depot.active),
  };
}

/**
 * Get all depots
 * Matches backend GET /depots
 */
export async function getAllDepots(): Promise<Depot[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/depots`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("We couldn't load depots right now.");
  }

  const data = (await response.json()) as Array<Depot & { address?: string; location?: string }>;
  return data.map(normalizeDepot);
}

/**
 * Get a single depot by ID
 * Matches backend GET /depots/{id}
 */
export async function getDepotById(id: string): Promise<Depot> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/depots/${id}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("We couldn't load this depot right now.");
  }

  const depot = (await response.json()) as Depot & { address?: string; location?: string };
  return normalizeDepot(depot);
}

/**
 * Create a new depot
 * Matches backend POST /depots/create
 */
export async function createDepot(input: CreateDepotInput): Promise<Depot> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
    const payload = {
      name: input.name,
      location: input.location,
      description: input.description,
      active: input.status === "ACTIVE",
      countryId: input.countryId,
    };
    const res = await fetch(`${apiUrl}/depots/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error(
        await getResponseErrorMessage(res, "We couldn't create the depot right now."),
      );
    }

    return res.json() as Promise<Depot>;
  } catch (error) {
    throw new Error(getDepotApiErrorMessage(error, "We couldn't create the depot right now."));
  }
}

/**
 * Update an existing depot
 * Matches backend PUT /depots/{id}
 */
export async function updateDepot(id: string, input: UpdateDepotInput): Promise<Depot> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
    const payload = {
      name: input.name,
      location: input.location,
      address: input.address ?? input.location,
      description: input.description,
      active: input.status === "ACTIVE",
      countryId: input.countryId,
    };
    const res = await fetch(`${apiUrl}/depots/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error(
        await getResponseErrorMessage(res, "We couldn't save your changes right now."),
      );
    }

    return res.json() as Promise<Depot>;
  } catch (error) {
    throw new Error(getDepotApiErrorMessage(error, "We couldn't save your changes right now."));
  }
}

/**
 * Delete a depot
 * Matches backend DELETE /depots/{id}
 */
export async function deleteDepot(id: string): Promise<void> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

    const res = await fetch(`${apiUrl}/depots/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error(
        await getResponseErrorMessage(res, "We couldn't delete the depot right now."),
      );
    }
  } catch (error) {
    throw new Error(getDepotApiErrorMessage(error, "We couldn't delete the depot right now."));
  }
}
