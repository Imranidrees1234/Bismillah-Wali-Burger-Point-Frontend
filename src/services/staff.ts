import { useEffect, useState } from "react";
import { team, type TeamMember } from "@/data/team";
import { api, USE_MOCK } from "./api";

const KEY = "mock_team_v1";
const EVENT = "team-change";
type StaffRecord = TeamMember & { passwordHash?: string };
export type StaffDraft = { name: string; email: string; phone: string; active: boolean; banned: boolean; password?: string };

export function readTeam(): StaffRecord[] {
  if (typeof window === "undefined") return team;
  try {
    const saved: StaffRecord[] = JSON.parse(localStorage.getItem(KEY) ?? "null") ?? team;
    const members = saved.filter((member) => member.role === "admin" || member.role === "staff");
    // Remove retired-role accounts without resetting staff edits or passwords.
    if (members.length !== saved.length) localStorage.setItem(KEY, JSON.stringify(members));
    return members;
  } catch { return team; }
}
export function publicMember({ passwordHash: _passwordHash, ...member }: StaffRecord): TeamMember { return member; }
export function canSignIn(member: TeamMember): boolean { return (member.role === "admin" || member.role === "staff") && member.active && !member.banned; }
export function mockActor(): TeamMember | null {
  if (typeof window === "undefined") return null;
  const token = sessionStorage.getItem("auth_token") ?? localStorage.getItem("auth_token");
  const member = readTeam().find((m) => `mock-${m.id}` === token);
  return member && canSignIn(member) ? publicMember(member) : null;
}
export async function hashDemoPassword(password: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
export function subscribeTeam(listener: () => void) {
  const storage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) listener(); };
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", storage);
  return () => { window.removeEventListener(EVENT, listener); window.removeEventListener("storage", storage); };
}
function requireAdmin() {
  // Demo guard only. The MERN API must authorize every operation independently.
  if (mockActor()?.role !== "admin") throw new Error("Only the admin can manage staff.");
}
function write(members: StaffRecord[]) {
  localStorage.setItem(KEY, JSON.stringify(members));
  window.dispatchEvent(new Event(EVENT));
}
async function validate(draft: StaffDraft, id?: string) {
  const name = draft.name.trim();
  const email = draft.email.trim().toLowerCase();
  if (!name) throw new Error("Staff name is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  if (readTeam().some((m) => m.id !== id && m.email.toLowerCase() === email)) throw new Error("This email is already registered.");
  if ((!id || draft.password) && (draft.password?.length ?? 0) < 12) throw new Error("Password must have at least 12 characters.");
  const passwordHash = draft.password ? await hashDemoPassword(draft.password) : undefined;
  return { name, email, phone: draft.phone.trim(), active: draft.active && !draft.banned, banned: draft.banned, ...(passwordHash ? { passwordHash } : {}) };
}
export const staffService = {
  async list(): Promise<TeamMember[]> {
    if (!USE_MOCK) return (await api.get<TeamMember[]>("/staff")).data;
    requireAdmin();
    return readTeam().filter((m) => m.role === "staff").map(publicMember);
  },

  async create(draft: StaffDraft) {
    const payload = {
      name: draft.name,
      email: draft.email,
      phone: draft.phone ?? "",
      password: draft.password,
      active: draft.active ?? true,
      banned: draft.banned ?? false,
    };

    const res = await api.post("/staff", payload);
    return res.data;
  },

  
  async update(id: string, draft: StaffDraft): Promise<TeamMember> {
    if (!USE_MOCK) return (await api.patch<TeamMember>(`/staff/${id}`, draft)).data;
    requireAdmin();
    const existing = readTeam().find((m) => m.id === id && m.role === "staff");
    if (!existing) throw new Error("Staff member not found.");
    const fields = await validate(draft, id);
    requireAdmin();
    const updated = { ...existing, ...fields };
    write(readTeam().map((m) => m.id === id ? updated : m));
    return publicMember(updated);
  },
};

export function useTeamMembers() {
  const [members, setMembers] = useState<TeamMember[]>(team);
  useEffect(() => {
    if (!USE_MOCK) { api.get<TeamMember[]>("/team").then((r) => setMembers(r.data.filter((m) => m.role === "admin" || m.role === "staff"))).catch(() => { }); return; }
    const refresh = () => setMembers(readTeam().map(publicMember));
    refresh();
    return subscribeTeam(refresh);
  }, []);
  return members;
}