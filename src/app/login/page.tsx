"use client";

import { useState, SubmitEvent } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Login failed");
        return;
      }

      // Redirect based on database role
      const destination =
        result.data.role === "ADMIN" ? "/admin/users" : "/dashboard";

      window.location.assign(destination);
    } catch (error) {
      setError("Unable to connect to the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Left Section */}
      <section className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-14 text-white">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            SupportDesk<span className="text-indigo-400">.</span>
          </h1>

          <p className="mt-3 text-slate-400">
            Smart support. Better experiences.
          </p>
        </div>

        <div className="max-w-lg">
          <div className="mb-6 inline-block rounded-xl bg-white/10 p-4">
            <span className="text-4xl">🎫</span>
          </div>

          <h2 className="text-4xl font-bold leading-tight">
            Manage support requests with confidence.
          </h2>

          <p className="mt-5 leading-7 text-slate-300">
            Track tickets, manage conversations and resolve customer issues from
            one place.
          </p>
        </div>

        <p className="text-sm text-slate-500">
          © 2026 SupportDesk. All rights reserved.
        </p>
      </section>

      {/* Right Section */}
      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <h1 className="text-3xl font-bold text-slate-900">
              SupportDesk<span className="text-indigo-600">.</span>
            </h1>
          </div>

          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Welcome back
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            Sign in to your account
          </h2>

          <p className="mt-2 text-slate-500">
            Enter your details to access SupportDesk.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email address
              </label>

              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full text-black rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>

              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full text-black rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            {"Don't have an account? "}
            <Link
              href="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
