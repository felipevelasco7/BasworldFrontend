import type { Depot, CreateDepotInput, UpdateDepotInput } from "@/lib/types/depot";

function normalizeDepotStatus(status: unknown): Depot["status"] {
  return String(status).toUpperCase() === "INACTIVE" ? "INACTIVE" : "ACTIVE";
}

function normalizeDepot(depot: Depot & { address?: string; location?: string }): Depot {
  return {
    ...depot,
    location: depot.location ?? depot.address,
    status: normalizeDepotStatus(depot.status),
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
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${apiUrl}/depots/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    credentials: "include",
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(
      (error as { message?: string }).message ?? "We couldn't create the depot right now.",
    );
  }

  return res.json() as Promise<Depot>;
}

/**
 * Update an existing depot
 * Matches backend PUT /depots/{id}
 */
export async function updateDepot(id: string, input: UpdateDepotInput): Promise<Depot> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${apiUrl}/depots/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    credentials: "include",
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(
      (error as { message?: string }).message ?? "We couldn't save your changes right now.",
    );
  }

  return res.json() as Promise<Depot>;
}

/**
 * Delete a depot
 * Matches backend DELETE /depots/{id}
 */
export async function deleteDepot(id: string): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

  const res = await fetch(`${apiUrl}/depots/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(
      (error as { message?: string }).message ?? "We couldn't delete the depot right now.",
    );
  }
}
