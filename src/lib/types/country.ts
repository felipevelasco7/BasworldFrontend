import type { BadgeConfig } from "./shared";

export type CountryStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

export interface Country {
  id: number;
  name: string;
  code: string;
  currency: string;
  status: CountryStatus;
}

// Labels: enum → display string
export const COUNTRY_STATUS_LABELS: Record<CountryStatus, string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

// Reverse map: display label → enum
export const COUNTRY_STATUS_LABEL_TO_ENUM: Record<string, CountryStatus> = {
  Active: "ACTIVE",
  Draft: "DRAFT",
  Archived: "ARCHIVED",
};

// Badge config: enum → { variant, className }
export const COUNTRY_STATUS_CONFIG: Record<CountryStatus, BadgeConfig> = {
  ACTIVE: { variant: "secondary" },
  DRAFT: { variant: "outline", className: "border-none bg-status-draft-subtle text-status-draft" },
  ARCHIVED: { variant: "outline" },
};
