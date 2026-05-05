import type { Depot, CreateDepotInput, UpdateDepotInput, Country } from "@/lib/types/depot";

/**
 * Get all countries with their depots grouped
 * Matches backend GET /depots
 */
export async function getAllDepots(): Promise<Country[]> {
  const response = await fetch("http://localhost:8080/depots", {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch depots");
  }

  return response.json();
}

/**
 * Get a single depot by ID
 * Matches backend GET /depots/{id}
 */
export async function getDepotById(id: string): Promise<Depot> {
  const response = await fetch(`http://localhost:8080/depots/${id}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch depot");
  }

  return response.json();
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
    throw new Error((error as { message?: string }).message ?? "Failed to create depot");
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
    throw new Error((error as { message?: string }).message ?? "Failed to update depot");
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
    throw new Error((error as { message?: string }).message ?? "Failed to delete depot");
  }
}
