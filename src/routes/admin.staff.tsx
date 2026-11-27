import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Users, UserPlus, Pencil, Ban, UserCheck, UserX, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAppSelector } from "@/store";
import { staffService, type StaffDraft } from "@/services/staff";
import type { TeamMember } from "@/data/team";
import { getErrorMessage } from "@/lib/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin/staff")({
  head: () => ({
    meta: [
      { title: "Staff — BWB Management" },
      { name: "description", content: "Admin staff account management for BWB." },
      { property: "og:title", content: "Staff — BWB Management" },
      { property: "og:description", content: "Manage staff accounts and restaurant access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffPage,
});

const status = (m: TeamMember) => (m.banned ? "Banned" : m.active ? "Active" : "Disabled");
const draftFor = (m: TeamMember): StaffDraft => ({
  name: m.name,
  email: m.email,
  phone: m.phone,
  active: m.active,
  banned: !!m.banned,
});

function StaffPage() {
  const user = useAppSelector((s) => s.auth.user);
  if (user?.role !== "admin") return <Navigate to="/admin" replace />;
  return <StaffManagement />;
}

function StaffManagement() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<TeamMember | "new" | null>(null);
  const [action, setAction] = useState<{ member: TeamMember; kind: "Disable" | "Ban" | "Activate" } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    const refresh = () =>
      staffService
        .list()
        .then((list) => {
          if (alive) {
            setMembers(list);
            setError("");
          }
        })
        .catch((e) => {
          if (alive) setError(getErrorMessage(e, "Staff could not be loaded."));
        })
        .finally(() => {
          if (alive) setLoading(false);
        });

    void refresh();
    return () => {
      alive = false;
    };
  }, []);

  const reload = async () => setMembers(await staffService.list());

  const confirm = async () => {
    if (!action) return;
    setSaving(true);
    try {
      await staffService.update(action.member.id, {
        ...draftFor(action.member),
        active: action.kind === "Activate",
        banned: action.kind === "Ban",
      });
      await reload();
      toast.success(
        `${action.member.name} ${action.kind === "Activate" ? "activated" : action.kind === "Ban" ? "banned" : "disabled"}`
      );
      setAction(null);
    } catch (e) {
      toast.error(getErrorMessage(e, "Could not update staff."));
    } finally {
      setSaving(false);
    }
  };

  const visible = members.filter(
    (m) =>
      (filter === "all" || status(m).toLowerCase() === filter) &&
      `${m.name} ${m.email} ${m.phone}`.toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Staff</h1>
        <Button variant="flame" onClick={() => setEditing("new")}>
          <UserPlus />
          Add staff
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {["Total staff", "Active", "Disabled", "Banned"].map((label) => (
          <div key={label} className="flex items-center gap-3 border-b pb-4">
            <Users className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold">
                {label === "Total staff" ? members.length : members.filter((m) => status(m) === label).length}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Search staff"
            placeholder="Search staff"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40" aria-label="Staff status filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["all", "active", "disabled", "banned"].map((v) => (
              <SelectItem key={v} value={v}>
                {v === "all" ? "All statuses" : v.charAt(0).toUpperCase() + v.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <Loader2 className="animate-spin text-primary" />
      ) : error ? (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      ) : visible.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">No staff found.</p>
      ) : (
        <div className="divide-y border-y">
          {visible.map((m) => (
            <article key={m.id} className="flex flex-wrap items-center gap-4 py-5">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-muted font-semibold text-primary">
                {m.name
                  .split(" ")
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="min-w-0 flex-1 basis-40">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{m.name}</p>
                  <Badge variant={m.banned ? "destructive" : m.active ? "default" : "secondary"}>
                    {status(m)}
                  </Badge>
                </div>
                <p className="break-all text-sm text-muted-foreground">{m.email}</p>
                <p className="text-xs text-muted-foreground">{m.phone || "—"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" aria-label={`Edit ${m.name}`} onClick={() => setEditing(m)}>
                  <Pencil />
                  Edit
                </Button>
                {status(m) === "Active" ? (
                  <Button size="sm" variant="outline" onClick={() => setAction({ member: m, kind: "Disable" })}>
                    <UserX />
                    Disable
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => setAction({ member: m, kind: "Activate" })}>
                    <UserCheck />
                    Activate
                  </Button>
                )}
                {!m.banned && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive"
                    onClick={() => setAction({ member: m, kind: "Ban" })}
                  >
                    <Ban />
                    Ban
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <StaffForm
          member={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={reload}
        />
      )}

      <AlertDialog
        open={!!action}
        onOpenChange={(open) => {
          if (!open && !saving) setAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {action?.kind} {action?.member.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {action?.kind === "Activate"
                ? "This staff member will be able to sign in and place shop orders again."
                : "This staff member will be signed out and cannot sign in or place shop orders until the admin activates the account."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <Button
              variant={action?.kind === "Activate" ? "flame" : "destructive"}
              disabled={saving}
              onClick={confirm}
            >
              {saving && <Loader2 className="animate-spin" />}
              {action?.kind}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StaffForm({
  member,
  onClose,
  onSaved,
}: {
  member: TeamMember | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<StaffDraft>(
    member ? draftFor(member) : { name: "", email: "", phone: "", password: "", active: true, banned: false }
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (member) await staffService.update(member.id, draft);
      else await staffService.create(draft);
      await onSaved();
      toast.success(member ? "Staff updated" : "Staff created");
      onClose();
    } catch (e) {
      setError(getErrorMessage(e, "Could not save staff."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{member ? "Edit staff" : "Add staff"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="staff-name">Full name</Label>
            <Input
              id="staff-name"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-email">Email</Label>
            <Input
              id="staff-email"
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-phone">Phone</Label>
            <Input
              id="staff-phone"
              type="tel"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="staff-password">{member ? "New password (optional)" : "Password"}</Label>
            <Input
              id="staff-password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required={!member}
              value={draft.password ?? ""}
              onChange={(e) => setDraft({ ...draft, password: e.target.value })}
            />
          </div>
          {draft.banned ? (
            <Badge variant="destructive">Banned</Badge>
          ) : (
            <div className="flex items-center justify-between">
              <Label htmlFor="staff-active">Active account</Label>
              <Switch
                id="staff-active"
                checked={draft.active}
                onCheckedChange={(active) => setDraft({ ...draft, active })}
              />
            </div>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="flame" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />}
              Save staff
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}