import { createFileRoute, Link, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Flame, Loader2, LogOut, PlusCircle, ClipboardList } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { signedOut } from "@/store/authSlice";
import { restaurant } from "@/data/menu";
import { authService } from "@/services/auth";
import { getErrorMessage } from "@/lib/error";
import { toast } from "sonner";

export const Route = createFileRoute("/staff")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Staff App — BWB" },
      { name: "description", content: "Create in-shop orders on the BWB staff app." },
      { property: "og:title", content: "Staff App — BWB" },
      { property: "og:description", content: "In-shop order taking for BWB staff." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffLayout,
});

function StaffLayout() {
  const { user, hydrated } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [layoutError, setLayoutError] = useState("");

  if (!hydrated) return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) return <Navigate to="/login" replace />;

  const signOut = async () => {
    setLayoutError("");
    try {
      queryClient.clear();
      sessionStorage.removeItem("auth_token");
      await authService.logout().catch(() => undefined);
      dispatch(signedOut());
      navigate({ to: "/login", replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, "Sign out failed");
      setLayoutError(msg);
      toast.error(msg);
    }
  };

  const tab = "flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-semibold";
  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-muted/40 pb-20">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-ink px-4 text-ink-foreground">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-flame"><Flame className="h-4 w-4" /></span>
        <div className="leading-tight"><p className="font-display text-lg">{restaurant.name}</p><p className="text-xs opacity-70">{user.name}</p></div>
        {user.role !== "staff" && <Link to="/admin" className="ml-auto text-xs underline">Dashboard</Link>}
        <button onClick={signOut} aria-label="Sign out" className={user.role === "staff" ? "ml-auto p-2" : "p-2"}><LogOut className="h-5 w-5" /></button>
      </header>
      {layoutError && <div className="p-4"><p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{layoutError}</p></div>}
      <Outlet />
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-2xl border-t bg-card">
        <Link to="/staff" activeOptions={{ exact: true }} className={tab} activeProps={{ className: "text-primary" }} inactiveProps={{ className: "text-muted-foreground" }}><PlusCircle className="h-5 w-5" />New order</Link>
        <Link to="/staff/orders" className={tab} activeProps={{ className: "text-primary" }} inactiveProps={{ className: "text-muted-foreground" }}><ClipboardList className="h-5 w-5" />My orders</Link>
      </nav>
    </div>
  );
}