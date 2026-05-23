export type CountryStatus = "ACTIVE" | "ARCHIVED" | "DRAFT";

export interface Country {
  id: number;
  name: string;
  code: string;
  currency: string;
  status: CountryStatus;
}

export const COUNTRY_STATUS_CONFIG: Record<
  CountryStatus,
  { variant?: "default" | "secondary" | "destructive" | "outline"; className?: string }
> = {
  ACTIVE: { variant: "secondary" },
  DRAFT: { variant: "outline", className: "border-none bg-status-draft-subtle text-status-draft" },
  ARCHIVED: { variant: "outline" },
};
