import type { SidebarStats } from "@/lib/types";
import { mockSidebarStats } from "@/lib/mock";

/**
 * Get sidebar statistics (badge counts)
 *
 * TODO: Replace with real API call to backend
 * Example: return await fetch('/api/stats/sidebar').then(r => r.json())
 */

export async function getSidebarStats(): Promise<SidebarStats> {
  return mockSidebarStats;
}
