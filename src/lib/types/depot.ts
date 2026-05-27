import type { BadgeConfig } from "./shared";

export type DepotStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

export interface Depot {
  id: number;
  name: string;
  countryId: number;
  description?: string;
  location?: string;
  address?: string;
  status: DepotStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CountryWithDepots {
  id: number;
  name: string;
  code: string;
  currency: string;
  depots: Depot[];
}

export interface CreateDepotInput {
  name: string;
  countryId: number;
  description?: string;
  location?: string;
  status: DepotStatus;
}

export interface UpdateDepotInput {
  name: string;
  countryId: number;
  description?: string;
  location?: string;
  address?: string;
  status: DepotStatus;
}

export type DepotFilterOptions = {
  statuses: DepotStatus[];
};

// Labels: enum → display string
export const DEPOT_STATUS_LABELS: Record<DepotStatus, string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

// Reverse map: display label → enum
export const DEPOT_STATUS_LABEL_TO_ENUM: Record<string, DepotStatus> = {
  Active: "ACTIVE",
  Draft: "DRAFT",
  Archived: "ARCHIVED",
};

// Badge config: enum → { variant, className }
export const DEPOT_STATUS_CONFIG: Record<DepotStatus, BadgeConfig> = {
  ACTIVE: { variant: "secondary" },
  DRAFT: { variant: "outline", className: "border-none bg-status-draft-subtle text-status-draft" },
  ARCHIVED: { variant: "outline" },
};
