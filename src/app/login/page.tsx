"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("from") || "/";

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-fill demo credentials in dev/sandbox
  const handleQuickFill = () => {
    setEmail("freelancer@example.com");
    setPassword("password123");
    setError(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      router.push(redirectPath);
    }, 500);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background-custom relative overflow-hidden px-4 select-none">
      {/* Decorative gradient blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-brand/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-status-paid/5 blur-[120px] pointer-events-none"></div>

      {/* Grid Pattern Background overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>

      {/* Login Box */}
      <div className="w-full max-w-[420px] z-10">
        {/* Logo and Header */}
        <div className="flex flex-col items-center justify-center mb-8 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-brand flex items-center justify-center text-background-custom font-extrabold text-2xl tracking-tighter shadow-[0_0_20px_rgba(217,119,6,0.3)] animate-pulse">
            S
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold tracking-tight text-text-primary">Welcome to Settlr</h1>
            <p className="text-xs text-text-secondary mt-1">Dedicated client accounts and auto-reconciliation.</p>
          </div>
        </div>

        {/* Card Panel (Glassmorphism) */}
        <div className="card-panel p-8 backdrop-blur-md bg-surface/40 border border-border-custom/50 shadow-2xl rounded-2xl space-y-6">
          <h2 className="text-md font-bold text-text-primary border-b border-border-custom/30 pb-3">
            Sign In to Dashboard
          </h2>

          {error && (
            <div className="text-xs border border-status-unmatched/25 bg-status-unmatched/5 text-status-unmatched px-3.5 py-3 rounded-lg flex items-center space-x-2 animate-shake">
              <span className="font-bold">⚠️</span>
              <p className="font-semibold">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email field */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">
                Freelancer Email
              </label>
              <input
                id="email"
                type="email"
                required
                disabled={loading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-background-custom/60 border border-border-custom rounded-lg px-3.5 py-2.5 text-xs text-text-primary focus:outline-none focus:border-brand/70 placeholder:text-text-secondary/40 transition-colors"
              />
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-[10px] uppercase font-bold tracking-wider text-text-secondary">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-background-custom/60 border border-border-custom rounded-lg px-3.5 py-2.5 text-xs text-text-primary focus:outline-none focus:border-brand/70 placeholder:text-text-secondary/40 transition-colors"
              />
            </div>

            {/* Sign in Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary text-xs font-bold py-2.5 mt-2 rounded-lg flex items-center justify-center space-x-2 active:scale-[0.98] transition-transform"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-background-custom border-t-transparent rounded-full animate-spin"></span>
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          {/* Quick Demo Assist */}
          <div className="border-t border-border-custom/30 pt-4 flex flex-col items-center space-y-2">
            <p className="text-[10px] text-text-secondary font-medium">Testing in the sandbox?</p>
            <button
              onClick={handleQuickFill}
              type="button"
              className="text-xs text-brand hover:underline font-semibold flex items-center space-x-1"
            >
              <span>⚡ Click to quick-fill demo credentials</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full flex items-center justify-center bg-background-custom">
          <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
