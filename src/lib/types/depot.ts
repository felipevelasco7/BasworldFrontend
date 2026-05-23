export type DepotStatus = "ACTIVE" | "ARCHIVED" | "DRAFT";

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

// Country with depots for API response grouping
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

export const DEPOT_STATUS_CONFIG: Record<
  DepotStatus,
  {
    variant?: "default" | "secondary" | "destructive" | "outline";
    className?: string;
  }
> = {
  ACTIVE: { variant: "secondary" },
  DRAFT: { variant: "outline", className: "border-none bg-status-draft-subtle text-status-draft" },
  ARCHIVED: { variant: "outline" },
};
