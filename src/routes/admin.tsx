import { createFileRoute, Link, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Flame, LayoutDashboard, BarChart3, ClipboardList, Package, Wallet, Users, Settings, LogOut, Menu as MenuIcon, X, Loader2, Store } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { signedOut } from "@/store/authSlice";
import { roleLabel } from "@/data/team";
import { restaurant } from "@/data/menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OrderNotifications } from "@/components/admin/OrderNotifications";
import { authService } from "@/services/auth";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Administration — BWB Management" },
      { name: "description", content: "Administrator tools for the BWB restaurant." },
      { property: "og:title", content: "Administration — BWB Management" },
      { property: "og:description", content: "Secure access to BWB restaurant management." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

// const soon = [
//   { label: "Cash closing", icon: Wallet },
//   { label: "Settings", icon: Settings },
// ];

function AdminLayout() {
  const { user, hydrated } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !user) navigate({ to: "/login", replace: true });
  }, [hydrated, user, navigate]);

  if (!hydrated || !user) return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  if (user.role === "staff") return <Navigate to="/staff" replace />;

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    sessionStorage.removeItem("auth_token");
    await authService.logout().catch(() => undefined);
    dispatch(signedOut());
    navigate({ to: "/login", replace: true });
  };

  const navItem = "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors";

  return (
    <div className="min-h-screen bg-muted/40 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className={cn("fixed inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground transition-transform lg:static lg:w-auto lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex h-16 items-center justify-between px-5">
          <Link to="/admin" className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-flame"><Flame className="h-4 w-4" /></span><span className="font-display text-xl">{restaurant.name}</span></Link>
          <button className="lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
        </div>
        <nav className="space-y-1 px-3 py-4">
          <Link to="/admin" activeOptions={{ exact: true }} onClick={() => setOpen(false)} className={navItem} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground" }} inactiveProps={{ className: "hover:bg-sidebar-accent" }}><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
          <Link to="/admin/analytics" onClick={() => setOpen(false)} className={navItem} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground" }} inactiveProps={{ className: "hover:bg-sidebar-accent" }}><BarChart3 className="h-4 w-4" />Analytics</Link>
          <Link to="/admin/orders" onClick={() => setOpen(false)} className={navItem} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground" }} inactiveProps={{ className: "hover:bg-sidebar-accent" }}><ClipboardList className="h-4 w-4" />Orders</Link>
          <Link to="/admin/products" onClick={() => setOpen(false)} className={navItem} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground" }} inactiveProps={{ className: "hover:bg-sidebar-accent" }}><Package className="h-4 w-4" />Products</Link>
           {user.role === "admin" && <Link to="/admin/staff" onClick={() => setOpen(false)} className={navItem} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground" }} inactiveProps={{ className: "hover:bg-sidebar-accent" }}><Users className="h-4 w-4" />Staff</Link>}
           {user.role === "admin" && <Link to="/admin/website" onClick={() => setOpen(false)} className={navItem} activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground" }} inactiveProps={{ className: "hover:bg-sidebar-accent" }}><Store className="h-4 w-4" />Website Setting</Link>}
          <Link to="/staff" className={cn(navItem, "hover:bg-sidebar-accent")}><Store className="h-4 w-4" />Take shop order</Link>
          <p className="px-3 pb-1 pt-5 text-xs uppercase tracking-wider opacity-50">................................</p>
          {/* {soon.map(({ label, icon: Icon }) => <span key={label} className={cn(navItem, "cursor-not-allowed opacity-40")}><Icon className="h-4 w-4" />{label}</span>)} */}
          <Link to="/" className={cn(navItem, "mt-4 hover:bg-sidebar-accent")}><Store className="h-4 w-4" />View website</Link>
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card px-4 lg:px-8">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><MenuIcon className="h-5 w-5" /></button>
          <div className="ml-auto flex items-center gap-3">
            {user.role === "admin" && <OrderNotifications key={user.id} userId={user.id} />}
            <div className="text-right leading-tight"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-muted-foreground">{roleLabel[user.role]}</p></div>
            <Button variant="outline" size="sm" onClick={signOut}><LogOut />Sign out</Button>
          </div>
        </header>
        <div className="p-4 lg:p-8"><Outlet /></div>
      </div>
    </div>
  );
}
