"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { GoogleIcon } from "@hugeicons/core-free-icons";

function LoginContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const error = searchParams.get("error");

  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = () => {
    setLoading(true);
    signIn("google", { callbackUrl });
  };

  // Map NextAuth error codes to user-friendly messages
  const getErrorMessage = (errorCode: string | null): string | null => {
    if (!errorCode) return null;
    const errorMessages: Record<string, string> = {
      OAuthSignin: "Error starting the sign-in flow. Please try again.",
      OAuthCallback: "Error completing the sign-in. Please try again.",
      OAuthAccountNotLinked:
        "This email is already linked to another account.",
      Default: "An unexpected error occurred. Please try again.",
    };
    return errorMessages[errorCode] || errorMessages.Default;
  };

  const errorMessage = getErrorMessage(error);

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

          {errorMessage && (
            <div className="text-xs border border-status-unmatched/25 bg-status-unmatched/5 text-status-unmatched px-3.5 py-3 rounded-lg flex items-center space-x-2 animate-shake">
              <span className="font-bold">⚠️</span>
              <p className="font-semibold">{errorMessage}</p>
            </div>
          )}

          {/* Google Sign-In Button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full btn-primary text-xs font-bold py-3 rounded-lg flex items-center justify-center space-x-3 active:scale-[0.98] transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-background-custom border-t-transparent rounded-full animate-spin"></span>
                <span>Redirecting to Google...</span>
              </>
            ) : (
              <>
                <HugeiconsIcon icon={GoogleIcon} size={16} />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Footer note */}
          <div className="border-t border-border-custom/30 pt-4 flex flex-col items-center space-y-2">
            <p className="text-[10px] text-text-secondary font-medium text-center leading-relaxed">
              By signing in, you agree to Settlr&apos;s Terms of Service and Privacy Policy.
            </p>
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
