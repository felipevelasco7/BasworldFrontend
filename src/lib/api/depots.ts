import type { Depot, CreateDepotInput, UpdateDepotInput } from "@/lib/types/depot";
import { apiUrl, handleResponse } from "./utils";

function normalizeDepotStatus(status: unknown, active?: unknown): Depot["status"] {
  if (typeof active === "boolean") return active ? "ACTIVE" : "INACTIVE";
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

export async function getAllDepots(): Promise<Depot[]> {
  const res = await fetch(apiUrl("/depots"), { credentials: "include" });
  const data = await handleResponse<Array<Depot & { address?: string; location?: string }>>(
    res,
    "Failed to load depots",
  );
  return data.map(normalizeDepot);
}

export async function getDepotById(id: string): Promise<Depot> {
  const res = await fetch(apiUrl(`/depots/${id}`), { credentials: "include" });
  const depot = await handleResponse<Depot & { address?: string; location?: string }>(
    res,
    "Failed to load depot",
  );
  return normalizeDepot(depot);
}

export async function createDepot(input: CreateDepotInput): Promise<Depot> {
  const res = await fetch(apiUrl("/depots/create"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      name: input.name,
      location: input.location,
      description: input.description,
      active: input.status === "ACTIVE",
      countryId: input.countryId,
    }),
  });
  return handleResponse<Depot>(res, "Failed to create depot");
}

export async function updateDepot(id: string, input: UpdateDepotInput): Promise<Depot> {
  const res = await fetch(apiUrl(`/depots/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      name: input.name,
      location: input.location,
      address: input.address ?? input.location,
      description: input.description,
      active: input.status === "ACTIVE",
      countryId: input.countryId,
    }),
  });
  return handleResponse<Depot>(res, "Failed to update depot");
}

export async function deleteDepot(id: string): Promise<void> {
  const res = await fetch(apiUrl(`/depots/${id}`), {
    method: "DELETE",
    credentials: "include",
  });
  await handleResponse<void>(res, "Failed to delete depot");
}
