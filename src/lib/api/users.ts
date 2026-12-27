import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types";

// PUT /api/users/my-profile -> updates the account name.
// The backend returns the user row without technicianProfile, so callers
// should merge the new name into the existing session user.
export function updateMyProfile(payload: { name: string }) {
  return apiFetch<AuthUser>("/api/users/my-profile", {
    method: "PUT",
    body: payload,
  });
}
