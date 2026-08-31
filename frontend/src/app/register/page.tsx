"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register, ApiError } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { AuthShell } from "@/components/auth-shell";
import { TextField } from "@/components/text-field";

export default function RegisterPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      // The backend's /auth/register also returns an accessToken, so
      // registering logs the user straight in — no separate login step.
      const result = await register({ name, email, password });
      setAuth(result.accessToken, result.user);
      router.push("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (user) {
    return (
      <AuthShell title="You're already logged in">
        <p className="text-sm text-muted">Signed in as {user.email}.</p>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-accent">
          Back to the menu &rarr;
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create an account" subtitle="Order faster next time.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          label="Name"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="-mt-2 text-xs text-muted">At least 8 characters.</p>
        {error && <p className="text-sm text-accent">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-accent py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
