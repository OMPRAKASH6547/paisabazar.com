"use client";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    terms: false,
    privacy: false,
  });
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!json.success) {
      setLoading(false);
      toast.error(json.error);
      return;
    }
    await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setLoading(false);
    router.push("/customer");
    router.refresh();
  }

  return (
    <div className="mp-grid flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md mp-card p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-navy">Create your MyPaisa account</h1>
        <p className="mt-1 text-sm text-muted">Everyone starts as a customer. Provider access is a separate application.</p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <div>
            <Label>Full name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <Label>Mobile</Label>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-1"
              checked={form.terms}
              onChange={(e) => setForm({ ...form, terms: e.target.checked })}
            />
            I agree to the{" "}
            <Link href="/terms" className="text-emerald">
              Terms of use
            </Link>
          </label>
          <label className="flex items-start gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-1"
              checked={form.privacy}
              onChange={(e) => setForm({ ...form, privacy: e.target.checked })}
            />
            I agree to the{" "}
            <Link href="/privacy" className="text-emerald">
              Privacy policy
            </Link>
          </label>
          <Button className="w-full" variant="emerald" disabled={loading}>
            {loading ? "Creating account…" : "Register"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link className="font-semibold text-emerald" href="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
