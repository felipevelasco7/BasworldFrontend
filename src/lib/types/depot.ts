export type DepotStatus = "ACTIVE" | "INACTIVE";

export interface Depot {
  id: number;
  name: string;
  countryId: number;
  description?: string;
  address?: string;
  status: DepotStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Country {
  id: number;
  name: string;
  depots: Depot[];
}

export interface CreateDepotInput {
  name: string;
  countryId: number;
  description?: string;
  address?: string;
  status: DepotStatus;
}

export interface UpdateDepotInput {
  name: string;
  countryId: number;
  description?: string;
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
  ACTIVE: {
    variant: "secondary",
  },
  INACTIVE: {
    variant: "outline",
  },
};
