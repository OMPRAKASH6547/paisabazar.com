import type { Role } from "@/config/site";

export const providerRoles: Role[] = [
  "individual_provider",
  "business_provider",
];

export const staffRoles: Role[] = ["branch_manager", "staff"];

export function isProviderRole(role?: Role | null) {
  return role === "individual_provider" || role === "business_provider";
}

export function isStaffRole(role?: Role | null) {
  return role === "branch_manager" || role === "staff";
}

export function isAdmin(role?: Role | null) {
  return role === "super_admin";
}

export function dashboardPath(role?: Role | null) {
  switch (role) {
    case "super_admin":
      return "/admin";
    case "business_provider":
      return "/business";
    case "individual_provider":
      return "/provider";
    case "branch_manager":
    case "staff":
      return "/staff";
    default:
      return "/customer";
  }
}

export function canAccessPath(role: Role | undefined, pathname: string) {
  if (pathname.startsWith("/admin")) return role === "super_admin";
  if (pathname.startsWith("/business")) return role === "business_provider" || role === "super_admin";
  if (pathname.startsWith("/provider")) {
    return role === "individual_provider" || role === "business_provider" || role === "super_admin";
  }
  if (pathname.startsWith("/staff")) {
    return role === "staff" || role === "branch_manager" || role === "super_admin";
  }
  if (pathname.startsWith("/customer")) return Boolean(role);
  return true;
}
