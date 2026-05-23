import type { Depot, CreateDepotInput, UpdateDepotInput } from "@/lib/types/depot";
import { apiUrl, handleResponse } from "./utils";

export async function getAllDepots(): Promise<Depot[]> {
  const res = await fetch(apiUrl("/depots"), { credentials: "include" });
  return handleResponse<Depot[]>(res, "Failed to load depots");
}

export async function getDepotById(id: string): Promise<Depot> {
  const res = await fetch(apiUrl(`/depots/${id}`), { credentials: "include" });
  return handleResponse<Depot>(res, "Failed to load depot");
}

export async function createDepot(input: CreateDepotInput): Promise<Depot> {
  const res = await fetch(apiUrl("/depots"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      name: input.name,
      location: input.location,
      description: input.description,
      countryId: input.countryId,
      status: input.status,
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
      address: input.address,
      description: input.description,
      countryId: input.countryId,
      status: input.status,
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
