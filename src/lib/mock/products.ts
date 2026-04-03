import type { Product } from "@/lib/types";

export const mockProducts: Product[] = [
  {
    id: 1,
    name: "Cleaning",
    description: "Cleaning service for super dirty trucks",
    category: "Services",
    status: "active",
    createdAt: "2026-01-01",
    updatedAt: "2026-01-02",
  },
  {
    id: 2,
    name: "Dutch Registration",
    description: "Mandatory registration for dutch trucks",
    category: "Documents",
    status: "active",
    createdAt: "2026-01-03",
    updatedAt: "2026-01-04",
  },
  {
    id: 3,
    name: "BAS Delivery Service",
    description: "Delivery service for very old trucks",
    category: "Services",
    status: "active",
    createdAt: "2026-01-05",
    updatedAt: "2026-01-06",
  },
];
