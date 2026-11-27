import { beforeEach, describe, expect, it, vi } from "vitest";
import { staffService, mockActor, readTeam, canSignIn, type StaffDraft } from "./staff";
import { team, type TeamMember } from "@/data/team";
import { authService, DEMO_PASSWORD } from "./auth";
import { ordersService, type NewOrder } from "./orders";

const draft: StaffDraft = { name: "Test Staff", email: "test.staff@example.com", phone: "03001234567", active: true, banned: false, password: "test-pass-1234" };
const physical: NewOrder = { order_source: "physical", created_by: "u-s1", customer: { name: "Walk-in", phone: "" }, items: [], subtotal: 450, tax: 72, discount: 0, delivery_fee: 0, total: 522, payment: { method: "Cash", status: "unpaid" } };
const signAs = (id: string) => sessionStorage.setItem("auth_token", `mock-${id}`);
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe("two-role team", () => {
  const retired = { id: "u-mgr", name: "Former Manager", email: "manager@bwb.pk", role: "manager", phone: "", active: true };
  it("has only admin and staff accounts", () => {
    expect([...new Set(team.map((member) => member.role))].sort()).toEqual(["admin", "staff"]);
    expect(team.some((member) => member.id === retired.id)).toBe(false);
  });
  it("removes cached managers while preserving staff edits and unrelated order data", () => {
    const edited = { ...team[1], name: "Edited Staff", passwordHash: "preserved-hash" };
    localStorage.setItem("mock_team_v1", JSON.stringify([team[0], retired, edited]));
    localStorage.setItem("mock_orders", "preserved-orders");
    expect(readTeam()).toEqual([team[0], edited]);
    expect(JSON.parse(localStorage.getItem("mock_team_v1") ?? "[]")).toEqual([team[0], edited]);
    expect(localStorage.getItem("mock_orders")).toBe("preserved-orders");
  });
  it("rejects a cached manager login and revokes its existing session", async () => {
    localStorage.setItem("mock_team_v1", JSON.stringify([...team, retired]));
    signAs(retired.id);
    expect(await authService.current()).toBeNull();
    await expect(authService.login(retired.email, DEMO_PASSWORD)).rejects.toThrow("Invalid email or password");
    await expect(ordersService.create({ ...physical, created_by: retired.id })).rejects.toThrow("Only an active");
  });
  it("rejects unsupported roles even if an external account is active", () => {
    expect(canSignIn(retired as unknown as TeamMember)).toBe(false);
  });
});

describe("admin-only staff management", () => {
  it("requires at least 12 characters for a staff password", async () => {
    signAs("u-admin");
    await expect(staffService.create({ ...draft, password: "shortpass" })).rejects.toThrow("at least 12 characters");
  });
  it("admin can create a staff account that signs in with its assigned password", async () => {
    signAs("u-admin");
    const member = await staffService.create(draft);
    expect(member.role).toBe("staff");
    expect(member.active).toBe(true);
    expect((await authService.login(draft.email, draft.password ?? "")).user.id).toBe(member.id);
    expect(localStorage.getItem("mock_team_v1")).not.toContain(draft.password);
  });
  it("admin can edit a staff account", async () => {
    signAs("u-admin");
    const changed = await staffService.update("u-s1", { name: "Bilal Updated", email: "bilal.new@example.com", phone: "03009999999", active: true, banned: false });
    expect(changed.name).toBe("Bilal Updated");
    expect((await authService.login(changed.email, DEMO_PASSWORD)).user.phone).toBe("03009999999");
  });
  it.each(["u-mgr", "u-s1", "signed-out"])("%s cannot create staff", async (id) => {
    signAs(id);
    await expect(staffService.create(draft)).rejects.toThrow("Only the admin");
  });
  it.each(["u-mgr", "u-s1", "signed-out"])("%s cannot edit, disable or ban staff", async (id) => {
    signAs(id);
    await expect(staffService.update("u-s1", { ...draft, active: false, banned: true })).rejects.toThrow("Only the admin");
  });
  it.each([false, true])("disabled staff (banned=%s) cannot sign in or place a shop order", async (banned) => {
    signAs("u-admin");
    await staffService.update("u-s1", { name: "Bilal Ahmed", email: "bilal@bwb.pk", phone: "", active: false, banned });
    await expect(authService.login("bilal@bwb.pk", DEMO_PASSWORD)).rejects.toThrow(banned ? "banned" : "disabled");
    signAs("u-s1");
    expect(mockActor()).toBeNull();
    await expect(ordersService.create(physical)).rejects.toThrow("Only an active");
    expect(localStorage.getItem("mock_orders")).toBeNull();
    expect(localStorage.getItem("bwb_order_alerts")).toBeNull();
  });
  it("active staff can place a physical order", async () => {
    signAs("u-s1");
    const order = await ordersService.create(physical);
    expect(order.created_by).toBe("u-s1");
    expect(order.order_source).toBe("physical");
    expect(order.total).toBe(522);
  });
  it("rechecks account access after an order submission has started", async () => {
    vi.useFakeTimers();
    try {
      signAs("u-s1");
      const pending = ordersService.create(physical);
      const rejected = expect(pending).rejects.toThrow("Only an active");
      signAs("u-admin");
      await staffService.update("u-s1", { name: "Bilal", email: "bilal@bwb.pk", phone: "", active: false, banned: false });
      signAs("u-s1");
      await vi.runAllTimersAsync();
      await rejected;
    } finally { vi.useRealTimers(); }
  });
  it("reactivated staff can sign in again", async () => {
    signAs("u-admin");
    const fields = { name: "Bilal", email: "bilal@bwb.pk", phone: "", active: false, banned: true };
    await staffService.update("u-s1", fields);
    await staffService.update("u-s1", { ...fields, active: true, banned: false });
    expect((await authService.login(fields.email, DEMO_PASSWORD)).user.active).toBe(true);
  });
  it("staff cannot submit a shop order under another account", async () => {
    signAs("u-s1");
    await expect(ordersService.create({ ...physical, created_by: "u-s2" })).rejects.toThrow("Only an active");
  });
});