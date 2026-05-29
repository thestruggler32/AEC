"use client";

import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background px-6 py-16">
      <div className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-8 shadow-sm">
        <p className="text-sm uppercase tracking-[0.2em] text-secondary">Access</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground">PitchVision AI Control Room</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          The local demo now exposes live public strategy, weather, teams, stadiums, matches, and analytics endpoints.
          Authentication remains available in the backend for production deployment, but you do not need to sign in to explore the strategy engine in this local preview.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            Open Dashboard
          </Link>
          <Link
            href="/prediction"
            className="rounded-md border border-border px-5 py-3 text-sm font-semibold text-foreground"
          >
            Open Strategy Engine
          </Link>
        </div>
      </div>
    </div>
  );
}
