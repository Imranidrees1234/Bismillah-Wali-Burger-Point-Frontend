import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Flame, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { restaurant } from "@/data/menu";
import { authService } from "@/services/auth";
import { getErrorMessage } from "@/lib/error";

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    email: typeof search["email"] === "string" ? search["email"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Choose a new password — BWB" },
      { name: "description", content: "Choose a new password for your BWB team account." },
      { property: "og:title", content: "Choose a new password — BWB" },
      { property: "og:description", content: "Set a new password for your BWB team account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { email } = Route.useSearch();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email) {
      setError("Email address is missing. Please try reset again.");
      return;
    }
    if (password.length < 12) {
      setError("Choose a password with at least 12 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(email, password);
      toast.success("Password updated. Please sign in.");
      navigate({ to: "/login", replace: true });
    } catch (reason) {
      const message = getErrorMessage(reason, "Failed to reset password. Try again.");
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/login" className="mb-6 flex items-center justify-center gap-2 text-ink-foreground">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-flame">
            <Flame className="h-5 w-5" />
          </span>
          <span className="font-display text-3xl">{restaurant.name}</span>
        </Link>
        <form onSubmit={submit} className="space-y-5 rounded-2xl bg-card p-8 shadow-card">
          <div>
            <h1 className="text-4xl">Choose a new password</h1>
            <p className="text-sm text-muted-foreground">
              Resetting password for: <span className="font-semibold text-foreground">{email}</span>
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={12}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" variant="flame" size="xl" className="w-full" disabled={loading}>
            {loading ? <><Loader2 className="animate-spin" />Saving…</> : "Save new password"}
          </Button>
          <Button asChild variant="ghost" className="w-full">
            <Link to="/login"><ArrowLeft />Back to sign in</Link>
          </Button>
        </form>
      </div>
    </div>
  );
}