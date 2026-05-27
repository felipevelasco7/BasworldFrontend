import type {
  EligibilityRule,
  CreateEligibilityRuleInput,
  UpdateEligibilityRuleInput,
} from "@/lib/types";
import { apiUrl } from "./utils";

export async function getEligibilityRules(): Promise<EligibilityRule[]> {
  const response = await fetch(apiUrl("/eligibility-rules"), {
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch eligibility rules");
  }

  return response.json();
}

export async function getEligibilityRuleById(id: number): Promise<EligibilityRule> {
  const response = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch eligibility rule ${id}`);
  }

  return response.json();
}

export async function getEligibilityRulesByProduct(productId: number): Promise<EligibilityRule[]> {
  const response = await fetch(apiUrl(`/eligibility-rules/by-product/${productId}`), {
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch eligibility rules for product ${productId}`);
  }

  return response.json();
}

export async function getEligibilityRulesByDepot(depotId: number): Promise<EligibilityRule[]> {
  const response = await fetch(apiUrl(`/eligibility-rules/by-depot/${depotId}`), {
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch eligibility rules for depot ${depotId}`);
  }

  return response.json();
}

export async function getEligibilityRulesByProductAndDepot(
  productId: number,
  depotId: number,
): Promise<EligibilityRule[]> {
  const response = await fetch(
    apiUrl(`/eligibility-rules/by-product-depot/${productId}/${depotId}`),
    {
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch eligibility rules for product ${productId} and depot ${depotId}`,
    );
  }

  return response.json();
}

export async function createEligibilityRule(
  rule: CreateEligibilityRuleInput,
): Promise<EligibilityRule> {
  const response = await fetch(apiUrl("/eligibility-rules"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(rule),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to create eligibility rule");
  }

  return response.json();
}

export async function updateEligibilityRule(
  id: number,
  rule: UpdateEligibilityRuleInput,
): Promise<EligibilityRule> {
  const response = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(rule),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update eligibility rule");
  }

  return response.json();
}

export async function deleteEligibilityRule(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/eligibility-rules/${id}`), {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to delete eligibility rule");
  }
}

//THIS IS NOT RESTFUL API STYLE
export async function activateEligibilityRule(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/eligibility-rules/${id}/activate`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to activate eligibility rule");
  }
}

//THIS IS NOT RESTFUL API STYLE
export async function deactivateEligibilityRule(id: number): Promise<void> {
  const response = await fetch(apiUrl(`/eligibility-rules/${id}/deactivate`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to deactivate eligibility rule");
  }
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
