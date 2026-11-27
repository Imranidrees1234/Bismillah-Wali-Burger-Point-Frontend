// Mock team accounts. Replace with backend users once the API exists.
export type Role = "admin" | "staff";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  active: boolean;
  banned?: boolean;
}

export const team: TeamMember[] = [
  { id: "u-admin", name: "Imran Idrees", email: "imran@gmail.com", role: "admin", phone: "0300 1111111", active: true },
  { id: "u-s1", name: "Bilal Ahmed", email: "bilal@bwb.pk", role: "staff", phone: "0302 3333333", active: true },
  { id: "u-s2", name: "Ayesha Khan", email: "ayesha@bwb.pk", role: "staff", phone: "0303 4444444", active: true },
  { id: "u-s3", name: "Usman Raza", email: "usman@bwb.pk", role: "staff", phone: "0304 5555555", active: true },
];

export interface AdminPermissions {
  viewRevenue: boolean;
  viewReports: boolean;
  viewStaffPerformance: boolean;
  manageBilling: boolean;
}
export const roleLabel: Record<Role, string> = { admin: "Admin / Owner", staff: "Staff" };

