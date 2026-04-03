import type { User } from "@/lib/types";
import { mockCurrentUser } from "@/lib/mock";

/**
 * Get the currently authenticated user
 *
 * TODO: Replace with real API call to backend
 * Example: return await fetch('/api/auth/me').then(r => r.json())
 */

export async function getCurrentUser(): Promise<User> {
  return mockCurrentUser;
}
