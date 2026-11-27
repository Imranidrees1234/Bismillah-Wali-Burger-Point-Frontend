import { queryOptions, useQuery } from "@tanstack/react-query";
import { ordersService } from "@/services/orders";
import { type AdminPermissions } from "@/data/team";
import { useAppSelector } from "@/store";

export const ordersQuery = queryOptions({ queryKey: ["orders"], queryFn: () => ordersService.list() });
export const useOrders = () => useQuery(ordersQuery);

/** Admin retains all management permissions; staff use their own app. */
export function usePermissions(): AdminPermissions & { isAdmin: boolean } {
  const role = useAppSelector((s) => s.auth.user?.role);
  if (role === "admin") return { isAdmin: true, viewRevenue: true, viewReports: true, viewStaffPerformance: true, manageBilling: true };
  return { isAdmin: false, viewRevenue: false, viewReports: false, viewStaffPerformance: false, manageBilling: false };
}
