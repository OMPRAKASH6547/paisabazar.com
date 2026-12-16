"use client";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dashboardPath } from "@/lib/permissions";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (result?.error) {
      toast.error("Invalid email or password.");
      return;
    }
    const callback = params.get("callbackUrl");
    if (callback) {
      router.push(callback);
      router.refresh();
      return;
    }
    const me = await fetch("/api/profile").then((r) => r.json());
    router.push(dashboardPath(me.data?.user?.role));
    router.refresh();
  }

  return (
    <div className="mp-grid flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md mp-card p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-navy">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Sign in to manage bookings and availability.</p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button className="w-full" variant="emerald" disabled={loading}>
            {loading ? "Signing in…" : "Login"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted">
          New here?{" "}
          <Link className="font-semibold text-emerald" href="/register">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
