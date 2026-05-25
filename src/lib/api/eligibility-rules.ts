import type {
  EligibilityRule,
  CreateEligibilityRuleInput,
  UpdateEligibilityRuleInput,
} from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";


export async function getEligibilityRules(): Promise<EligibilityRule[]> {
  const response = await fetch(`${API_BASE_URL}/eligibility-rules`, {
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
  const response = await fetch(`${API_BASE_URL}/eligibility-rules/${id}`, {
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


export async function getEligibilityRulesByProduct(
  productId: number,
): Promise<EligibilityRule[]> {
  const response = await fetch(
    `${API_BASE_URL}/eligibility-rules/by-product/${productId}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch eligibility rules for product ${productId}`);
  }

  return response.json();
}


export async function getEligibilityRulesByDepot(
  depotId: number,
): Promise<EligibilityRule[]> {
  const response = await fetch(
    `${API_BASE_URL}/eligibility-rules/by-depot/${depotId}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    },
  );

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
    `${API_BASE_URL}/eligibility-rules/by-product-depot/${productId}/${depotId}`,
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
  const response = await fetch(`${API_BASE_URL}/eligibility-rules`, {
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
  const response = await fetch(`${API_BASE_URL}/eligibility-rules/${id}`, {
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
  const response = await fetch(`${API_BASE_URL}/eligibility-rules/${id}`, {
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


export async function activateEligibilityRule(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/eligibility-rules/${id}/activate`, {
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


export async function deactivateEligibilityRule(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/eligibility-rules/${id}/deactivate`, {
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