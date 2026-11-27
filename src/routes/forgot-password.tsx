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

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Password help — BWB" },
      { name: "description", content: "Request password reset for BWB team access." },
      { property: "og:title", content: "Password help — BWB" },
      { property: "og:description", content: "Request password reset for your BWB account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await authService.forgotPassword(email);
      navigate({ 
        to: "/reset-password", 
        search: { email } 
      });
    } catch (reason) {
      const message = getErrorMessage(reason, "Account not found or inactive.");
      setError(message);
      toast.error(message);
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
            <h1 className="text-4xl">Reset password</h1>
            <p className="text-sm text-muted-foreground">Enter your registered email to continue.</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              type="email" 
              autoComplete="email" 
              value={email} 
              onChange={(event) => setEmail(event.target.value)} 
              required 
            />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <Button type="submit" variant="flame" size="xl" className="w-full" disabled={loading}>
            {loading ? <><Loader2 className="animate-spin" /> Verifying…</> : "Verify Email & Reset"}
          </Button>

          <Button asChild variant="ghost" className="w-full">
            <Link to="/login"><ArrowLeft />Back to sign in</Link>
          </Button>
        </form>
      </div>
    </div>
  );
}