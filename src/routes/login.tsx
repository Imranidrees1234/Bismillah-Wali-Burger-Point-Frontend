import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Flame, Loader2 } from "lucide-react";
import { getErrorMessage } from "@/lib/error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/auth";
import { useAppDispatch } from "@/store";
import { signedIn } from "@/store/authSlice";
import { restaurant } from "@/data/menu";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Team Sign In — BWB" },
      { name: "description", content: "Sign in to the BWB restaurant management system." },
      { property: "og:title", content: "Team Sign In — BWB" },
      { property: "og:description", content: "Restaurant management sign in." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { user, token } = await authService.login(email, password);
      sessionStorage.setItem("auth_token", token);
      dispatch(signedIn(user));
      navigate({ to: user.role === "staff" ? "/staff" : "/admin", replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Sign in failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-ink-foreground">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-flame"><Flame className="h-5 w-5" /></span>
          <span className="font-display text-3xl">{restaurant.name}</span>
        </Link>
        <form onSubmit={submit} className="space-y-4 rounded-2xl bg-card p-8 shadow-card">
          <div>
            <h1 className="text-4xl">Team sign in</h1>
            <p className="text-sm text-muted-foreground">Admin and Staff access</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" required />
          </div>
          {error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <div className="text-right">
            <Link to="/forgot-password" className="text-sm font-semibold text-primary">Forgot password?</Link>
          </div>
          <Button type="submit" variant="flame" size="xl" className="w-full" disabled={loading}>
            {loading ? <><Loader2 className="animate-spin" />Signing in…</> : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}