import type {
  EligibilityRule,
  CreateEligibilityRuleInput,
  UpdateEligibilityRuleInput,
} from "@/lib/types";
import { apiUrl, handleResponse } from "./utils";

const HEADERS = { "Content-Type": "application/json" };

export async function getEligibilityRules(): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl("/eligibility-rules"), { headers: HEADERS, cache: "no-store" });
  return handleResponse<EligibilityRule[]>(res, "Failed to fetch eligibility rules");
}

export async function getEligibilityRuleById(id: number): Promise<EligibilityRule> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule>(res, `Failed to fetch eligibility rule ${id}`);
}

export async function getEligibilityRulesByProduct(productId: number): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl(`/eligibility-rules/by-product/${productId}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule[]>(
    res,
    `Failed to fetch eligibility rules for product ${productId}`,
  );
}

export async function getEligibilityRulesByDepot(depotId: number): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl(`/eligibility-rules/by-depot/${depotId}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule[]>(
    res,
    `Failed to fetch eligibility rules for depot ${depotId}`,
  );
}

export async function getEligibilityRulesByProductAndDepot(
  productId: number,
  depotId: number,
): Promise<EligibilityRule[]> {
  const res = await fetch(apiUrl(`/eligibility-rules/by-product-depot/${productId}/${depotId}`), {
    headers: HEADERS,
    cache: "no-store",
  });
  return handleResponse<EligibilityRule[]>(
    res,
    `Failed to fetch eligibility rules for product ${productId} and depot ${depotId}`,
  );
}

export async function createEligibilityRule(
  rule: CreateEligibilityRuleInput,
): Promise<EligibilityRule> {
  const res = await fetch(apiUrl("/eligibility-rules"), {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify(rule),
  });
  return handleResponse<EligibilityRule>(res, "Failed to create eligibility rule");
}

export async function updateEligibilityRule(
  id: number,
  rule: UpdateEligibilityRuleInput,
): Promise<EligibilityRule> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    method: "PUT",
    headers: HEADERS,
    body: JSON.stringify(rule),
  });
  return handleResponse<EligibilityRule>(res, "Failed to update eligibility rule");
}

export async function deleteEligibilityRule(id: number): Promise<void> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    method: "DELETE",
    headers: HEADERS,
  });
  return handleResponse<void>(res, "Failed to delete eligibility rule");
}

export async function activateEligibilityRule(id: number): Promise<void> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}/activate`), {
    method: "PATCH",
    headers: HEADERS,
  });
  return handleResponse<void>(res, "Failed to activate eligibility rule");
}

export async function deactivateEligibilityRule(id: number): Promise<void> {
  const res = await fetch(apiUrl(`/eligibility-rules/${id}/deactivate`), {
    method: "PATCH",
    headers: HEADERS,
  });
  return handleResponse<void>(res, "Failed to deactivate eligibility rule");
}

// REST-style alternative for the backend:
// Instead of separate /activate and /deactivate action endpoints,
// reuse the backend Status enum pattern (ACTIVE, DRAFT, ARCHIVED)
// and StatusUpdateDTO.
// PATCH /api/eligibility-rules/{id}
// Body: { "status": "ACTIVE" }, { "status": "DRAFT" }, or { "status": "ARCHIVED" }
//
// export type EligibilityRuleStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
//
// export async function patchEligibilityRuleStatus(
//   id: number,
//   status: EligibilityRuleStatus,
// ): Promise<EligibilityRule> {
//   const response = await fetch(apiUrl(`/eligibility-rules/${id}`), {
//     method: "PATCH",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({ status }),
//   });
//
//   return handleResponse<EligibilityRule>(
//     response,
//     "Failed to update eligibility rule status",
//   );
// }
//
// Backend refactor steps:
// 1. ProductRule.java: replace Boolean active / is_active with Status status.
// 2. EligibilityRuleDTO.java: replace Boolean active with Status status.
// 3. EligibilityRuleMapper.java: map status instead of active.
// 4. ProductRuleServiceImpl.java: replace setActive/getActive and activate/deactivate logic.
// 5. EligibilityRuleController.java: remove /activate and /deactivate handlers.
// 6. EligibilityRuleController.java: add PATCH /api/eligibility-rules/{id} using StatusUpdateDTO.
// 7. Database/data loader: migrate is_active values to status values.
// 8. Frontend types/UI: replace isActive with status.
