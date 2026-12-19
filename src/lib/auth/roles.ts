// Keep this list in sync with the `role` values in the profiles table.
export const ROLES = ["regular_user", "admin"] as const;
export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Where each role lands after signing in. Change it here in one place. */
export function homePathForRole(role: unknown): string {
  return role === "admin" ? "/admin" : "/dashboard";
}

/** Friendly label for showing a role in the UI. */
export function roleLabel(role: Role): string {
  return role === "admin" ? "Admin" : "Team member";
}
