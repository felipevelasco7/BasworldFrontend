export interface Country {
  id: number;
  name: string;
  code: string;
  currency: string;
  status?: "ACTIVE" | "ARCHIVED" | "DRAFT";
}
