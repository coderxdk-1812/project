"use client";

import { useState } from "react";
import { login } from "@/app/admin/login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-border p-8 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className="font-body text-sm">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            placeholder="admin@example.com"
            className="font-body"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="font-body text-sm">
            Password
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            placeholder="••••••••"
            className="font-body"
          />
        </div>
        {error && (
          <p className="text-sm text-destructive font-body bg-destructive/5 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}
        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-champagne hover:bg-champagne-600 text-white font-body"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Signing in…
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>
    </div>
  );
}